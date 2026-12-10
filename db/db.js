import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { config } from '../config/config.js';

fs.mkdirSync(path.dirname(config.dbFile), { recursive: true });

export const db = new DatabaseSync(config.dbFile);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

db.exec(`
-- Пользователи
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Галерея картинок для принта (раньше коллекция "categories": name = тема, imageSrc = картинка)
CREATE TABLE IF NOT EXISTS images (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,            -- тема / категория
  image_src TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Типы изделий (футболка мужская, женская, худи ...) — коллекция "products"
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,            -- трафарет 360x460 для холста
  type1 TEXT NOT NULL,           -- миниатюра для выбора
  hex TEXT NOT NULL,             -- JSON: доступные цвета ["#ffffff", ...]
  size TEXT NOT NULL,            -- JSON: {"XS": false, ...}  true = нет в наличии
  real_size TEXT NOT NULL,       -- JSON: ширина изделия в мм для расчёта формата печати
  price INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0
);

-- Бренды (коллекция "productcolor")
CREATE TABLE IF NOT EXISTS brands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  hex TEXT NOT NULL DEFAULT '',
  linke_brand TEXT NOT NULL DEFAULT '',
  src TEXT NOT NULL DEFAULT '',
  product_color TEXT NOT NULL DEFAULT '[]', -- JSON: цвета, которые есть у бренда
  size TEXT NOT NULL DEFAULT '{}',          -- JSON: {"XS": false, ...}
  price_extra INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0
);

-- Шрифты для текста
CREATE TABLE IF NOT EXISTS fonts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  value TEXT NOT NULL
);

-- Форматы печати и их цена
CREATE TABLE IF NOT EXISTS formats (
  format TEXT PRIMARY KEY,
  format_size INTEGER NOT NULL,
  price INTEGER NOT NULL
);

-- Заказы
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  product_id INTEGER,
  product_name TEXT NOT NULL,
  brand_name TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL,
  size TEXT NOT NULL,
  format TEXT NOT NULL,
  qty INTEGER NOT NULL DEFAULT 1,
  mockup_url TEXT NOT NULL,      -- PNG: как выглядит футболка
  print_url TEXT NOT NULL,       -- SVG: файл для печати
  unit_price INTEGER NOT NULL,
  shipping INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  status TEXT NOT NULL DEFAULT 'new',
  stripe_session_id TEXT,
  access_key TEXT NOT NULL,      -- ключ для гостя, чтобы видеть свой заказ
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_images_name ON images(name);

-- Фото изделия на модели: фото + маска футболки (белое = футболка), для перекраски с тенями.
-- brand_id = NULL — фото для всех брендов этого изделия.
CREATE TABLE IF NOT EXISTS mockups (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  brand_id INTEGER REFERENCES brands(id) ON DELETE CASCADE,
  photo TEXT NOT NULL,
  mask TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_mockups_product ON mockups(product_id);

-- Настройки магазина
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`);

// Первый администратор
if (!db.prepare(`SELECT 1 FROM users WHERE role = 'admin'`).get()) {
  db.prepare(`INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, 'admin')
    ON CONFLICT(email) DO UPDATE SET role = 'admin'`)
    .run(config.adminEmail, bcrypt.hashSync(config.adminPassword, 10), 'Администратор');
}

const defaults = { shipping_price: '1000', free_shipping_from: '20000', shop_name: 'QuiqPic' };
for (const [k, v] of Object.entries(defaults)) {
  db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)').run(k, v);
}

export function tx(fn) {
  db.exec('BEGIN');
  try {
    const r = fn();
    db.exec('COMMIT');
    return r;
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
}

export const getSetting = (key) => db.prepare('SELECT value FROM settings WHERE key = ?').get(key)?.value;

// ---- Преобразование строк БД в формат, который ожидает Angular-клиент (поля как в старой MongoDB) ----
const json = (s, def) => { try { return JSON.parse(s); } catch { return def; } };

export const toImage = (r) => r && { _id: String(r.id), id: r.id, name: r.name, imageSrc: r.image_src, title: r.title, active: !!r.active, sort: r.sort };

export const toProduct = (r) => r && {
  _id: String(r.id), id: r.id, name: r.name, type: r.type, type1: r.type1,
  hex: json(r.hex, []), size: json(r.size, {}), realSize: json(r.real_size, {}),
  price: r.price, active: !!r.active, sort: r.sort, mockups: mockupsFor(r.id),
};

export const toMockup = (r) => r && { id: r.id, productId: r.product_id, brandId: r.brand_id, photo: r.photo, mask: r.mask };

const mockupsFor = (productId) => db.prepare('SELECT * FROM mockups WHERE product_id = ? ORDER BY brand_id IS NOT NULL, id').all(productId).map(toMockup);

export const toBrand = (r) => r && {
  _id: String(r.id), id: r.id, name: r.name, hex: r.hex, linkeBrand: r.linke_brand, src: r.src,
  productColor: json(r.product_color, []), size: json(r.size, {}), priceExtra: r.price_extra, active: !!r.active, sort: r.sort,
};

export const toFont = (r) => r && { _id: String(r.id), id: r.id, name: r.name, value: r.value };

export const toOrder = (r) => r && {
  id: r.id, userId: r.user_id, customerName: r.customer_name, email: r.email, phone: r.phone, city: r.city,
  address: r.address, comment: r.comment, productId: r.product_id, productName: r.product_name, brandName: r.brand_name,
  color: r.color, size: r.size, format: r.format, qty: r.qty, mockupUrl: r.mockup_url, printUrl: r.print_url,
  unitPrice: r.unit_price, shipping: r.shipping, total: r.total, paymentMethod: r.payment_method,
  paymentStatus: r.payment_status, status: r.status, createdAt: r.created_at, updatedAt: r.updated_at,
};
