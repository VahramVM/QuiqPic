import { Router } from 'express';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { db, toOrder, tx } from '../db/db.js';
import { optionalAuth, requireAuth, HttpError } from '../middleware/auth.js';
import { priceOrder } from '../services/pricing.js';
import { stripe, paymentMode, createCheckout } from '../services/payments.js';
import { notifyShop } from '../services/mailer.js';
import { config } from '../config/config.js';

const router = Router();
const ordersDir = path.join(config.uploadsDir, 'orders');
fs.mkdirSync(ordersDir, { recursive: true });

/** Сохраняет data:URL картинки из редактора в файл */
function saveDataUrl(dataUrl, name, allowed) {
  const m = /^data:([\w/+.-]+)(;base64)?,(.*)$/s.exec(String(dataUrl || ''));
  if (!m) throw new HttpError(400, 'Нет изображения принта — сначала оформите дизайн');
  const mime = m[1].toLowerCase();
  if (!allowed.includes(mime)) throw new HttpError(400, 'Неверный формат изображения');
  const buf = m[2] ? Buffer.from(m[3], 'base64') : Buffer.from(decodeURIComponent(m[3]), 'utf8');
  if (buf.length > 20 * 1024 * 1024) throw new HttpError(413, 'Изображение слишком большое');
  const file = `${name}${mime === 'image/png' ? '.png' : '.svg'}`;
  fs.writeFileSync(path.join(ordersDir, file), buf);
  return `/uploads/orders/${file}`;
}

function markPaid(orderId) {
  const changed = tx(() => {
    const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    if (!o || o.payment_status === 'paid') return false;
    db.prepare(`UPDATE orders SET payment_status = 'paid', status = CASE WHEN status = 'new' THEN 'paid' ELSE status END,
      updated_at = datetime('now') WHERE id = ?`).run(orderId);
    return true;
  });
  if (changed) notifyShop(toOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId)), 'Оплачен заказ');
}

/** Владелец, админ или гость со ссылкой (access key) */
function loadOrderFor(req) {
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id));
  if (!o) throw new HttpError(404, 'Заказ не найден');
  const own = req.user && (req.user.id === o.user_id || req.user.role === 'admin');
  const key = String(req.query.key || req.body?.key || '');
  const keyOk = key.length > 0 && key.length === o.access_key.length &&
    crypto.timingSafeEqual(Buffer.from(key), Buffer.from(o.access_key));
  if (!own && !keyOk) throw new HttpError(403, 'Нет доступа к заказу');
  return o;
}

// Предварительный расчёт цены
router.post('/quote', (req, res) => {
  const p = priceOrder(req.body || {});
  res.json({ unitPrice: p.unitPrice, qty: p.qty, subtotal: p.subtotal, shipping: p.shipping, total: p.total });
});

// Оформление заказа
router.post('/', optionalAuth, async (req, res) => {
  const b = req.body || {};
  for (const k of ['name', 'email', 'phone', 'city', 'address'])
    if (!String(b[k] || '').trim()) throw new HttpError(400, 'Заполните все поля доставки');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(b.email).trim())) throw new HttpError(400, 'Некорректный email');
  const method = b.paymentMethod === 'cash' ? 'cash' : 'card';
  const p = priceOrder(b);

  const stamp = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  const mockupUrl = saveDataUrl(b.mockupImage, `${stamp}-mockup`, ['image/png']);
  const printUrl = saveDataUrl(b.printImage, `${stamp}-print`, ['image/svg+xml', 'image/png']);
  const accessKey = crypto.randomBytes(16).toString('hex');

  const info = db.prepare(`INSERT INTO orders (user_id, customer_name, email, phone, city, address, comment,
      product_id, product_name, brand_name, color, size, format, qty, mockup_url, print_url, unit_price, shipping, total,
      payment_method, access_key)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
    req.user?.id ?? null, String(b.name).trim(), String(b.email).trim().toLowerCase(), String(b.phone).trim(),
    String(b.city).trim(), String(b.address).trim(), String(b.comment || '').slice(0, 1000),
    p.product.id, p.product.name, p.brand?.name || '', String(b.color), String(b.size), p.format, p.qty,
    mockupUrl, printUrl, p.unitPrice, p.shipping, p.total, method, accessKey);
  const id = Number(info.lastInsertRowid);
  const order = { ...toOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(id)), accessKey };

  let checkoutUrl = null;
  if (method === 'card' && stripe) {
    const origin = /^https?:\/\/[\w.:-]+$/.test(req.headers.origin || '') ? req.headers.origin : config.frontendUrl;
    const session = await createCheckout(order, origin);
    db.prepare('UPDATE orders SET stripe_session_id = ? WHERE id = ?').run(session.id, id);
    checkoutUrl = session.url;
  }
  notifyShop(order, 'Новый заказ');
  res.status(201).json({ id, accessKey, total: order.total, paymentMethod: method, paymentMode, checkoutUrl });
});

router.get('/my', requireAuth, (req, res) => {
  res.json(db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(req.user.id).map(toOrder));
});

router.get('/:id', optionalAuth, async (req, res) => {
  let o = loadOrderFor(req);
  // Если вернулись со страницы Stripe, а вебхук ещё не пришёл — проверим оплату сами
  if (stripe && o.stripe_session_id && o.payment_status !== 'paid') {
    const s = await stripe.checkout.sessions.retrieve(o.stripe_session_id);
    if (s.payment_status === 'paid') { markPaid(o.id); o = loadOrderFor(req); }
  }
  res.json(toOrder(o));
});

// Повторная попытка оплаты картой (Stripe)
router.post('/:id/pay', optionalAuth, async (req, res) => {
  const o = loadOrderFor(req);
  if (o.payment_status === 'paid') throw new HttpError(400, 'Заказ уже оплачен');
  if (!stripe) throw new HttpError(400, 'Онлайн-оплата не настроена');
  const origin = /^https?:\/\/[\w.:-]+$/.test(req.headers.origin || '') ? req.headers.origin : config.frontendUrl;
  const session = await createCheckout({ ...toOrder(o), accessKey: o.access_key }, origin);
  db.prepare('UPDATE orders SET stripe_session_id = ? WHERE id = ?').run(session.id, o.id);
  res.json({ checkoutUrl: session.url });
});

// Демо-оплата — работает только когда Stripe не настроен
router.post('/:id/demo-pay', optionalAuth, (req, res) => {
  if (paymentMode !== 'demo') throw new HttpError(400, 'Демо-оплата отключена');
  const o = loadOrderFor(req);
  const card = String(req.body.card || '').replace(/\s/g, '');
  if (!/^\d{16}$/.test(card)) throw new HttpError(400, 'Введите 16 цифр номера карты');
  if (card.endsWith('0002')) throw new HttpError(402, 'Банк отклонил платёж (тестовая карта)');
  markPaid(o.id);
  res.json(toOrder(loadOrderFor(req)));
});

router.post('/:id/cancel', optionalAuth, (req, res) => {
  const o = loadOrderFor(req);
  if (o.status !== 'new' || o.payment_status === 'paid') throw new HttpError(400, 'Этот заказ уже нельзя отменить');
  db.prepare(`UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ?`).run(o.id);
  res.json(toOrder(loadOrderFor(req)));
});

// Вебхук Stripe (подключается в app.js до express.json)
export const stripeWebhook = [
  express.raw({ type: 'application/json' }),
  (req, res) => {
    if (!stripe) return res.status(400).end();
    let event;
    try {
      event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], config.stripeWebhookSecret);
    } catch (e) {
      return res.status(400).send(`Webhook error: ${e.message}`);
    }
    if (event.type === 'checkout.session.completed' && event.data.object.payment_status === 'paid') {
      markPaid(Number(event.data.object.metadata.orderId));
    }
    res.json({ received: true });
  },
];

export default router;
