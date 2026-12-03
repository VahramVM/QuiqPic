// Заполняет пустую базу стартовыми данными: изделия (трафареты из uploads/), бренды, галерея, шрифты, форматы.
// Запуск: npm run seed   (повторный запуск ничего не дублирует)
import fs from 'node:fs';
import path from 'node:path';
import { db, tx } from './db.js';
import { config } from '../config/config.js';

const COLORS = ['#ffffff', '#1c1c1c', '#9e9e9e', '#1f2a44', '#c62828', '#2e7d32', '#f9a825', '#6a1b9a', '#ef6c9a', '#4fc3f7', '#e8dcc4', '#6b6b47'];
const SIZES = { XS: false, S: false, M: false, L: false, XL: false, XXL: false };
const REAL = { XS: 609, S: 648, M: 686, L: 724, XL: 762, XXL: 800 };
const exists = (url) => fs.existsSync(path.join(config.root, url));

tx(() => {
  // ---- Форматы печати (размеры как в исходном data.service) ----
  const fmt = db.prepare('INSERT OR IGNORE INTO formats (format, format_size, price) VALUES (?, ?, ?)');
  fmt.run('A3', 297, 3000); fmt.run('A4', 297, 2000); fmt.run('A5', 210, 1500); fmt.run('A6', 148, 1000);

  // ---- Изделия. Порядок важен: редактор по умолчанию берёт второе изделие ----
  if (!db.prepare('SELECT COUNT(*) AS n FROM products').get().n) {
    const ins = db.prepare(`INSERT INTO products (name, type, type1, hex, size, real_size, price, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    const items = [
      ['Мужская на модели', '/uploads/men17.png', 5500, COLORS],
      ['Футболка классическая', '/uploads/my1.png', 4500, COLORS],
      ['Футболка плотная', '/uploads/Trafaret3.1.png', 5900, COLORS.slice(0, 8)],
      ['Женская', '/uploads/w1.png', 4900, COLORS],
      ['Женская на модели', '/uploads/w3.png', 5500, COLORS.slice(0, 9)],
    ].filter(([, img]) => exists(img));
    items.forEach(([name, img, price, colors], i) =>
      ins.run(name, img, img, JSON.stringify(colors), JSON.stringify(SIZES), JSON.stringify(REAL), price, i));
  }

  // ---- Бренды ----
  if (!db.prepare('SELECT COUNT(*) AS n FROM brands').get().n) {
    const logo = (name, color) => {
      const file = `/uploads/brands/${name.toLowerCase()}.svg`;
      fs.writeFileSync(path.join(config.root, file),
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80"><rect width="200" height="80" rx="12" fill="${color}"/><text x="100" y="52" text-anchor="middle" font-family="Arial Black,Arial" font-size="32" font-weight="900" fill="#fff">${name}</text></svg>`);
      return file;
    };
    const ins = db.prepare(`INSERT INTO brands (name, hex, linke_brand, src, product_color, size, price_extra, sort) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
    ins.run('Basic', COLORS[0], '', logo('Basic', '#26a69a'), JSON.stringify(COLORS), JSON.stringify(SIZES), 0, 0);
    ins.run('Premium', COLORS[1], '', logo('Premium', '#37474f'), JSON.stringify(COLORS.slice(0, 6)),
      JSON.stringify({ ...SIZES, XS: true }), 1500, 1);
    ins.run('Eco', COLORS[10], '', logo('Eco', '#558b2f'), JSON.stringify([COLORS[0], COLORS[10], COLORS[11], COLORS[5]]),
      JSON.stringify({ S: false, M: false, L: false, XL: false }), 1000, 2);
  }

  // ---- Галерея картинок ----
  if (!db.prepare('SELECT COUNT(*) AS n FROM images').get().n) {
    const themes = ['Абстракция', 'Абстракция', 'Абстракция', 'Абстракция', 'Природа', 'Природа', 'Природа', 'Природа',
      'Космос', 'Космос', 'Космос', 'Животные', 'Животные', 'Животные', 'Надписи', 'Надписи', 'Надписи', 'Надписи'];
    const ins = db.prepare('INSERT INTO images (name, image_src, sort) VALUES (?, ?, ?)');
    themes.forEach((t, i) => {
      const src = `/uploads/gallery/seed-${i + 1}.svg`;
      if (exists(src)) ins.run(t, src, i);
    });
    // Картинки из исходного проекта
    ['Music.svg', 'Break time.svg', 'steampunk_bg_2020.svg', 'Haso1.svg', 'attachment-2.svg', '888.svg']
      .map((f) => `/uploads/${f}`).filter(exists)
      .forEach((src, i) => ins.run('Разное', src, 100 + i));
  }

  // ---- Шрифты ----
  if (!db.prepare('SELECT COUNT(*) AS n FROM fonts').get().n) {
    const ins = db.prepare('INSERT INTO fonts (name, value) VALUES (?, ?)');
    [['Arial', 'Arial'], ['Times New Roman', 'Times New Roman'], ['Georgia', 'Georgia'], ['Courier New', 'Courier New'],
      ['Impact', 'Impact'], ['Comic Sans', 'Comic Sans MS'], ['Verdana', 'Verdana'], ['Trebuchet', 'Trebuchet MS']]
      .forEach(([n, v]) => ins.run(n, v));
  }
});

console.log('Готово: база заполнена стартовыми данными →', config.dbFile);
