import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { db, toImage, toProduct, toBrand, toFont, toOrder, getSetting } from '../db/db.js';
import { requireAdmin, HttpError } from '../middleware/auth.js';
import { adminUpload, fileUrl } from '../middleware/upload.js';
import { config } from '../config/config.js';

const router = Router();
router.use(requireAdmin);

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const bool = (v, def = true) => (v === undefined || v === '' ? def : v === true || v === 'true' || v === '1' || v === 1);
const int = (v, def = 0) => (Number.isFinite(parseInt(v)) ? parseInt(v) : def);
const jsonField = (v, def) => {
  if (v === undefined || v === '') return def;
  if (typeof v === 'object') return v;
  try { return JSON.parse(v); } catch { throw new HttpError(400, 'Неверный формат данных'); }
};
const hexList = (v) => {
  const list = jsonField(v, []);
  if (!Array.isArray(list)) throw new HttpError(400, 'Цвета должны быть списком');
  return list.map((c) => String(c).trim()).filter((c) => /^#[0-9a-f]{3,8}$/i.test(c));
};
const sizeMap = (v) => {
  const m = jsonField(v, {});
  return Object.fromEntries(SIZES.filter((s) => s in m).map((s) => [s, m[s] === true]));
};

/** Удаляем старый файл, только если он лежит в uploads и не используется в заказах */
function removeUpload(url) {
  if (!url || !url.startsWith('/uploads/') || url.startsWith('/uploads/orders/')) return;
  const stillUsed = ['SELECT 1 FROM images WHERE image_src = ?', 'SELECT 1 FROM products WHERE type = ? OR type1 = ?',
    'SELECT 1 FROM brands WHERE src = ?', 'SELECT 1 FROM mockups WHERE photo = ? OR mask = ?'].some((q) => db.prepare(q).get(...Array(q.split('?').length - 1).fill(url)));
  if (stillUsed) return;
  const file = path.join(config.root, url);
  if (file.startsWith(config.uploadsDir)) fs.rm(file, { force: true }, () => {});
}

// ================= Статистика =================
router.get('/stats', (_req, res) => {
  const one = (sql) => db.prepare(sql).get().v;
  res.json({
    revenue: one(`SELECT COALESCE(SUM(total),0) AS v FROM orders WHERE payment_status = 'paid'`),
    orders: one(`SELECT COUNT(*) AS v FROM orders`),
    activeOrders: one(`SELECT COUNT(*) AS v FROM orders WHERE status IN ('new','paid','printing')`),
    users: one(`SELECT COUNT(*) AS v FROM users`),
    images: one(`SELECT COUNT(*) AS v FROM images`),
    byStatus: db.prepare(`SELECT status, COUNT(*) AS count FROM orders GROUP BY status`).all(),
    byDay: db.prepare(`SELECT date(created_at) AS day, COUNT(*) AS orders,
        SUM(CASE WHEN payment_status = 'paid' THEN total ELSE 0 END) AS revenue
      FROM orders WHERE created_at >= date('now', '-13 days') GROUP BY day ORDER BY day`).all(),
    topProducts: db.prepare(`SELECT product_name AS name, SUM(qty) AS qty FROM orders WHERE status != 'cancelled'
      GROUP BY product_name ORDER BY qty DESC LIMIT 5`).all(),
  });
});

// ================= Галерея картинок =================
router.get('/images', (_req, res) => res.json(db.prepare('SELECT * FROM images ORDER BY name, sort, id').all().map(toImage)));

router.post('/images', adminUpload.array('images', 50), (req, res) => {
  const name = String(req.body.name || '').trim();
  if (!name) throw new HttpError(400, 'Укажите тему (категорию)');
  if (!req.files?.length) throw new HttpError(400, 'Загрузите хотя бы одну картинку');
  const ins = db.prepare('INSERT INTO images (name, image_src, title, sort) VALUES (?, ?, ?, ?)');
  const ids = req.files.map((f) => ins.run(name, fileUrl(f), String(req.body.title || ''), int(req.body.sort)).lastInsertRowid);
  res.status(201).json(ids.map((id) => toImage(db.prepare('SELECT * FROM images WHERE id = ?').get(id))));
});

router.put('/images/:id', adminUpload.single('image'), (req, res) => {
  const old = db.prepare('SELECT * FROM images WHERE id = ?').get(req.params.id);
  if (!old) throw new HttpError(404, 'Картинка не найдена');
  const src = req.file ? fileUrl(req.file) : old.image_src;
  db.prepare('UPDATE images SET name = ?, title = ?, image_src = ?, active = ?, sort = ? WHERE id = ?').run(
    String(req.body.name ?? old.name).trim() || old.name, String(req.body.title ?? old.title), src,
    bool(req.body.active, !!old.active) ? 1 : 0, int(req.body.sort, old.sort), old.id);
  if (req.file) removeUpload(old.image_src);
  res.json(toImage(db.prepare('SELECT * FROM images WHERE id = ?').get(old.id)));
});

router.put('/themes/rename', (req, res) => {
  const from = String(req.body.from || '').trim();
  const to = String(req.body.to || '').trim();
  if (!from || !to) throw new HttpError(400, 'Укажите старое и новое название темы');
  db.prepare('UPDATE images SET name = ? WHERE name = ?').run(to, from);
  res.json({ ok: true });
});

router.delete('/images/:id', (req, res) => {
  const old = db.prepare('SELECT * FROM images WHERE id = ?').get(req.params.id);
  if (old) {
    db.prepare('DELETE FROM images WHERE id = ?').run(old.id);
    removeUpload(old.image_src);
  }
  res.status(204).end();
});

// ================= Изделия (типы футболок) =================
router.get('/products', (_req, res) => res.json(db.prepare('SELECT * FROM products ORDER BY sort, id').all().map(toProduct)));

const productFiles = adminUpload.fields([{ name: 'type', maxCount: 1 }, { name: 'type1', maxCount: 1 }]);

function productValues(b, files, old) {
  const name = String(b.name ?? old?.name ?? '').trim();
  const type = files?.type?.[0] ? fileUrl(files.type[0]) : old?.type;
  const type1 = files?.type1?.[0] ? fileUrl(files.type1[0]) : (old?.type1 || type);
  if (!name) throw new HttpError(400, 'Укажите название');
  if (!type) throw new HttpError(400, 'Загрузите трафарет изделия (PNG 360×460 с прозрачностью)');
  const hex = b.hex !== undefined ? hexList(b.hex) : JSON.parse(old?.hex || '[]');
  if (!hex.length) throw new HttpError(400, 'Добавьте хотя бы один цвет');
  const size = b.size !== undefined ? sizeMap(b.size) : JSON.parse(old?.size || '{}');
  if (!Object.keys(size).length) throw new HttpError(400, 'Добавьте хотя бы один размер');
  const realSize = b.realSize !== undefined ? jsonField(b.realSize, {}) : JSON.parse(old?.real_size || '{}');
  for (const s of Object.keys(size)) if (!(Number(realSize[s]) > 300)) realSize[s] = { XS: 609, S: 648, M: 686, L: 724, XL: 762, XXL: 800 }[s];
  return [name, type, type1, JSON.stringify(hex), JSON.stringify(size), JSON.stringify(realSize),
    Math.max(0, int(b.price, old?.price ?? 0)), bool(b.active, old ? !!old.active : true) ? 1 : 0, int(b.sort, old?.sort ?? 0)];
}

router.post('/products', productFiles, (req, res) => {
  const v = productValues(req.body, req.files, null);
  const info = db.prepare(`INSERT INTO products (name, type, type1, hex, size, real_size, price, active, sort)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(...v);
  res.status(201).json(toProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid)));
});

router.put('/products/:id', productFiles, (req, res) => {
  const old = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!old) throw new HttpError(404, 'Изделие не найдено');
  const v = productValues(req.body, req.files, old);
  db.prepare(`UPDATE products SET name=?, type=?, type1=?, hex=?, size=?, real_size=?, price=?, active=?, sort=? WHERE id=?`)
    .run(...v, old.id);
  if (v[1] !== old.type) removeUpload(old.type);
  if (v[2] !== old.type1) removeUpload(old.type1);
  res.json(toProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(old.id)));
});

router.delete('/products/:id', (req, res) => {
  const old = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (old) {
    const mocks = db.prepare('SELECT * FROM mockups WHERE product_id = ?').all(old.id);
    db.prepare('DELETE FROM products WHERE id = ?').run(old.id);
    for (const m of mocks) { removeUpload(m.photo); removeUpload(m.mask); }
    removeUpload(old.type);
    removeUpload(old.type1);
  }
  res.status(204).end();
});

// ================= Фото изделия на модели =================
// Фото и маску готовит админка в браузере (автоматическое выделение футболки), сюда приходят готовые файлы.
const mockupFiles = adminUpload.fields([{ name: 'photo', maxCount: 1 }, { name: 'mask', maxCount: 1 }]);

router.post('/products/:id/mockups', mockupFiles, (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  const photo = req.files?.photo?.[0];
  const mask = req.files?.mask?.[0];
  const cleanup = () => [photo, mask].forEach((f) => f && fs.rm(f.path, { force: true }, () => {}));
  if (!product) { cleanup(); throw new HttpError(404, 'Изделие не найдено'); }
  if (!photo || !mask) { cleanup(); throw new HttpError(400, 'Нужны фото и маска футболки'); }
  if (!/^image\/(png|jpeg|webp)$/.test(photo.mimetype) || mask.mimetype !== 'image/png') {
    cleanup(); throw new HttpError(400, 'Фото — JPG, PNG или WEBP, маска — PNG');
  }
  const brandId = req.body.brandId ? int(req.body.brandId, 0) : null;
  if (brandId && !db.prepare('SELECT 1 FROM brands WHERE id = ?').get(brandId)) { cleanup(); throw new HttpError(400, 'Бренд не найден'); }
  // Одно фото на пару «изделие + бренд»: старое заменяем
  const old = db.prepare('SELECT * FROM mockups WHERE product_id = ? AND brand_id IS ?').get(product.id, brandId);
  const info = db.prepare('INSERT INTO mockups (product_id, brand_id, photo, mask) VALUES (?, ?, ?, ?)')
    .run(product.id, brandId, fileUrl(photo), fileUrl(mask));
  if (old) {
    db.prepare('DELETE FROM mockups WHERE id = ?').run(old.id);
    removeUpload(old.photo); removeUpload(old.mask);
  }
  res.status(201).json(toProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(product.id)));
});

router.delete('/mockups/:id', (req, res) => {
  const m = db.prepare('SELECT * FROM mockups WHERE id = ?').get(req.params.id);
  if (m) {
    db.prepare('DELETE FROM mockups WHERE id = ?').run(m.id);
    removeUpload(m.photo); removeUpload(m.mask);
  }
  res.status(204).end();
});

// ================= Бренды =================
router.get('/brands', (_req, res) => res.json(db.prepare('SELECT * FROM brands ORDER BY sort, id').all().map(toBrand)));

function brandValues(b, file, old) {
  const name = String(b.name ?? old?.name ?? '').trim();
  if (!name) throw new HttpError(400, 'Укажите название бренда');
  const colors = b.productColor !== undefined ? hexList(b.productColor) : JSON.parse(old?.product_color || '[]');
  const size = b.size !== undefined ? sizeMap(b.size) : JSON.parse(old?.size || '{}');
  const link = String(b.linkeBrand ?? old?.linke_brand ?? '').trim();
  if (link && !/^https?:\/\//i.test(link)) throw new HttpError(400, 'Ссылка должна начинаться с http:// или https://');
  return [name, colors[0] || '', link, file ? fileUrl(file) : (old?.src || ''), JSON.stringify(colors), JSON.stringify(size),
    Math.max(0, int(b.priceExtra, old?.price_extra ?? 0)), bool(b.active, old ? !!old.active : true) ? 1 : 0, int(b.sort, old?.sort ?? 0)];
}

router.post('/brands', adminUpload.single('src'), (req, res) => {
  const info = db.prepare(`INSERT INTO brands (name, hex, linke_brand, src, product_color, size, price_extra, active, sort)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(...brandValues(req.body, req.file, null));
  res.status(201).json(toBrand(db.prepare('SELECT * FROM brands WHERE id = ?').get(info.lastInsertRowid)));
});

router.put('/brands/:id', adminUpload.single('src'), (req, res) => {
  const old = db.prepare('SELECT * FROM brands WHERE id = ?').get(req.params.id);
  if (!old) throw new HttpError(404, 'Бренд не найден');
  db.prepare(`UPDATE brands SET name=?, hex=?, linke_brand=?, src=?, product_color=?, size=?, price_extra=?, active=?, sort=? WHERE id=?`)
    .run(...brandValues(req.body, req.file, old), old.id);
  if (req.file) removeUpload(old.src);
  res.json(toBrand(db.prepare('SELECT * FROM brands WHERE id = ?').get(old.id)));
});

router.delete('/brands/:id', (req, res) => {
  const old = db.prepare('SELECT * FROM brands WHERE id = ?').get(req.params.id);
  if (old) {
    const mocks = db.prepare('SELECT * FROM mockups WHERE brand_id = ?').all(old.id);
    db.prepare('DELETE FROM brands WHERE id = ?').run(old.id);
    removeUpload(old.src);
    for (const m of mocks) { removeUpload(m.photo); removeUpload(m.mask); }
  }
  res.status(204).end();
});

// ================= Шрифты =================
router.post('/fonts', (req, res) => {
  const name = String(req.body.name || '').trim();
  const value = String(req.body.value || '').trim();
  if (!name || !value) throw new HttpError(400, 'Укажите название и CSS-имя шрифта');
  const info = db.prepare('INSERT INTO fonts (name, value) VALUES (?, ?)').run(name, value);
  res.status(201).json(toFont(db.prepare('SELECT * FROM fonts WHERE id = ?').get(info.lastInsertRowid)));
});
router.delete('/fonts/:id', (req, res) => {
  db.prepare('DELETE FROM fonts WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

// ================= Цены: форматы печати и доставка =================
router.get('/settings', (_req, res) => {
  res.json({
    shopName: getSetting('shop_name'),
    shippingPrice: Number(getSetting('shipping_price')),
    freeShippingFrom: Number(getSetting('free_shipping_from')),
    formats: db.prepare('SELECT format, format_size AS formatSize, price FROM formats ORDER BY format').all(),
  });
});
router.put('/settings', (req, res) => {
  const b = req.body || {};
  const set = db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value');
  if (b.shopName !== undefined) set.run('shop_name', String(b.shopName).trim() || 'QuiqPic');
  if (b.shippingPrice !== undefined) set.run('shipping_price', String(Math.max(0, int(b.shippingPrice))));
  if (b.freeShippingFrom !== undefined) set.run('free_shipping_from', String(Math.max(0, int(b.freeShippingFrom))));
  if (Array.isArray(b.formats)) {
    for (const f of b.formats) db.prepare('UPDATE formats SET price = ? WHERE format = ?').run(Math.max(0, int(f.price)), String(f.format));
  }
  res.json({ ok: true });
});

// ================= Заказы =================
const STATUSES = ['new', 'paid', 'printing', 'shipped', 'delivered', 'cancelled'];
router.get('/orders', (req, res) => {
  const status = String(req.query.status || '');
  const rows = STATUSES.includes(status)
    ? db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC').all(status)
    : db.prepare('SELECT * FROM orders ORDER BY id DESC').all();
  res.json(rows.map(toOrder));
});
router.put('/orders/:id', (req, res) => {
  const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!o) throw new HttpError(404, 'Заказ не найден');
  const status = STATUSES.includes(req.body.status) ? req.body.status : o.status;
  const payment = ['unpaid', 'paid', 'refunded'].includes(req.body.paymentStatus) ? req.body.paymentStatus : o.payment_status;
  db.prepare(`UPDATE orders SET status = ?, payment_status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, payment, o.id);
  res.json(toOrder(db.prepare('SELECT * FROM orders WHERE id = ?').get(o.id)));
});

// ================= Пользователи =================
router.get('/users', (_req, res) => {
  res.json(db.prepare(`SELECT u.id, u.email, u.name, u.phone, u.role, u.created_at AS createdAt,
    (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders FROM users u ORDER BY u.id DESC`).all());
});
router.put('/users/:id', (req, res) => {
  if (Number(req.params.id) === req.user.id) throw new HttpError(400, 'Нельзя изменить свою собственную роль');
  db.prepare('UPDATE users SET role = ? WHERE id = ?').run(req.body.role === 'admin' ? 'admin' : 'user', req.params.id);
  res.json({ ok: true });
});

export default router;
