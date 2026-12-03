import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { db, toImage, toProduct, toBrand, toFont, getSetting } from '../db/db.js';
import { HttpError } from '../middleware/auth.js';
import { userUpload, fileUrl } from '../middleware/upload.js';
import { paymentMode } from '../services/payments.js';
import { config } from '../config/config.js';

const router = Router();

// Галерея картинок. /api/category?name=Космос — картинки одной темы; без name — все.
router.get('/category', (req, res) => {
  const name = String(req.query.name || '').trim();
  const rows = name
    ? db.prepare('SELECT * FROM images WHERE active = 1 AND name = ? ORDER BY sort, id').all(name)
    : db.prepare('SELECT * FROM images WHERE active = 1 ORDER BY sort, id').all();
  res.json(rows.map(toImage));
});

// Список тем галереи
router.get('/category/themes', (_req, res) => {
  res.json(db.prepare(`SELECT name, COUNT(*) AS count, MIN(image_src) AS imageSrc FROM images WHERE active = 1
    GROUP BY name ORDER BY MIN(sort), name`).all());
});

// Типы изделий
router.get('/product', (_req, res) => {
  res.json(db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY sort, id').all().map(toProduct));
});

// Бренды
router.get('/productcolor', (_req, res) => {
  res.json(db.prepare('SELECT * FROM brands WHERE active = 1 ORDER BY sort, id').all().map(toBrand));
});

router.get('/font', (_req, res) => {
  res.json(db.prepare('SELECT * FROM fonts ORDER BY name').all().map(toFont));
});

// Форматы печати и цены + общие настройки магазина
router.get('/shop-config', (_req, res) => {
  res.json({
    shopName: getSetting('shop_name'),
    currency: config.currency,
    currencySymbol: config.currencySymbol,
    paymentMode,
    shippingPrice: Number(getSetting('shipping_price') || 0),
    freeShippingFrom: Number(getSetting('free_shipping_from') || 0),
    formats: db.prepare('SELECT format, format_size AS formatSize, price AS formatPrise FROM formats ORDER BY format').all(),
  });
});

// Загрузка своей картинки покупателем
const uploadLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 40, standardHeaders: true, legacyHeaders: false });
router.post('/uploads', uploadLimiter, userUpload.single('image'), (req, res) => {
  if (!req.file) throw new HttpError(400, 'Файл не получен');
  res.status(201).json({ url: fileUrl(req.file) });
});

export default router;
