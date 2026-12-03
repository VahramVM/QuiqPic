// Автотесты API. Запуск: npm test  (используется временная база, ваша не трогается)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'quiqpic-test-'));
process.env.DB_FILE = path.join(tmp, 'test.db');
process.env.NODE_ENV = 'test';
process.env.STRIPE_SECRET_KEY = '';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'secret123';

let server, base;
const png = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const svg = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg"/>');
const json = (method, body, token) => ({
  method, headers: { 'content-type': 'application/json', ...(token ? { authorization: token } : {}) },
  body: body ? JSON.stringify(body) : undefined,
});

before(async () => {
  await import('../db/seed.js');
  const { app } = await import('../app.js');
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => { server?.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

const order = (extra = {}) => ({
  name: 'Тест', email: 'buyer@test.local', phone: '+37400000000', city: 'Ереван', address: 'ул. 1',
  productId: 2, color: '#ffffff', size: 'M', format: 'A4', qty: 1, paymentMethod: 'card',
  mockupImage: png, printImage: svg, ...extra,
});

test('каталог отдаёт изделия, бренды, галерею и форматы', async () => {
  const products = await (await fetch(`${base}/api/product`)).json();
  assert.ok(products.length >= 2);
  assert.ok(Array.isArray(products[0].hex));
  const brands = await (await fetch(`${base}/api/productcolor`)).json();
  assert.ok(brands.some((b) => b.name === 'Basic'));
  const images = await (await fetch(`${base}/api/category?name=`)).json();
  assert.ok(images.length > 0 && images[0].imageSrc);
  const cfg = await (await fetch(`${base}/api/shop-config`)).json();
  assert.deepEqual(cfg.formats.map((f) => f.format), ['A3', 'A4', 'A5', 'A6']);
});

test('цена считается на сервере: изделие + формат + бренд + доставка', async () => {
  const q = await (await fetch(`${base}/api/orders/quote`, json('POST', { productId: 2, color: '#ffffff', size: 'M', format: 'A4', qty: 2, brandName: 'Premium' }))).json();
  assert.equal(q.unitPrice, 4500 + 2000 + 1500);
  assert.equal(q.shipping, 1000);
  assert.equal(q.total, 8000 * 2 + 1000);
});

test('нельзя заказать отсутствующий размер или чужой цвет', async () => {
  let r = await fetch(`${base}/api/orders/quote`, json('POST', { productId: 2, color: '#ffffff', size: 'XS', format: 'A4', brandName: 'Premium' }));
  assert.equal(r.status, 400); // у бренда Premium нет XS
  r = await fetch(`${base}/api/orders/quote`, json('POST', { productId: 2, color: '#ef6c9a', size: 'M', format: 'A4', brandName: 'Premium' }));
  assert.equal(r.status, 400); // у Premium нет розового
  r = await fetch(`${base}/api/orders/quote`, json('POST', { productId: 2, color: '#123456', size: 'M', format: 'A4' }));
  assert.equal(r.status, 400);
});

test('гость оформляет заказ, видит его по ключу и оплачивает в демо-режиме', async () => {
  const res = await fetch(`${base}/api/orders`, json('POST', order()));
  assert.equal(res.status, 201);
  const created = await res.json();
  assert.equal(created.paymentMode, 'demo');
  assert.equal((await fetch(`${base}/api/orders/${created.id}`)).status, 403);
  const seen = await (await fetch(`${base}/api/orders/${created.id}?key=${created.accessKey}`)).json();
  assert.equal(seen.paymentStatus, 'unpaid');
  assert.ok(fs.existsSync(path.join(process.cwd(), seen.mockupUrl)));
  const declined = await fetch(`${base}/api/orders/${created.id}/demo-pay`, json('POST', { card: '4000000000000002', key: created.accessKey }));
  assert.equal(declined.status, 402);
  const paid = await (await fetch(`${base}/api/orders/${created.id}/demo-pay`, json('POST', { card: '4242424242424242', key: created.accessKey }))).json();
  assert.equal(paid.paymentStatus, 'paid');
  assert.equal(paid.status, 'paid');
  for (const f of [seen.mockupUrl, seen.printUrl]) fs.rmSync(path.join(process.cwd(), f), { force: true });
});

test('регистрация, вход и «мои заказы»', async () => {
  const reg = await fetch(`${base}/api/auth/register`, json('POST', { email: 'u@test.local', password: '123456' }));
  assert.equal(reg.status, 201);
  const { token } = await (await fetch(`${base}/api/auth/login`, json('POST', { email: 'u@test.local', password: '123456' }))).json();
  assert.match(token, /^Bearer /);
  const created = await (await fetch(`${base}/api/orders`, json('POST', order({ paymentMethod: 'cash' }), token))).json();
  const mine = await (await fetch(`${base}/api/orders/my`, { headers: { authorization: token } })).json();
  assert.ok(mine.some((o) => o.id === created.id));
  const o = mine.find((x) => x.id === created.id);
  for (const f of [o.mockupUrl, o.printUrl]) fs.rmSync(path.join(process.cwd(), f), { force: true });
  assert.equal((await fetch(`${base}/api/admin/stats`, { headers: { authorization: token } })).status, 403);
});

test('админка доступна только администратору', async () => {
  assert.equal((await fetch(`${base}/api/admin/orders`)).status, 401);
  const { token } = await (await fetch(`${base}/api/auth/login`, json('POST', { email: 'admin@test.local', password: 'secret123' }))).json();
  const stats = await (await fetch(`${base}/api/admin/stats`, { headers: { authorization: token } })).json();
  assert.ok(stats.orders >= 2);
  const upd = await (await fetch(`${base}/api/admin/orders/1`, json('PUT', { status: 'printing' }, token))).json();
  assert.equal(upd.status, 'printing');
});
