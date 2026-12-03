import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import { db } from '../db/db.js';
import { signToken, requireAuth, HttpError } from '../middleware/auth.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false,
  message: { message: 'Слишком много попыток, попробуйте через 15 минут' } });
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const publicUser = (u) => ({ id: u.id, email: u.email, name: u.name, phone: u.phone, role: u.role });

// localhost:5000/api/auth/register
router.post('/register', limiter, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  if (!emailRe.test(email)) throw new HttpError(400, 'Некорректный email');
  if (password.length < 6) throw new HttpError(400, 'Пароль должен быть не короче 6 символов');
  if (db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) throw new HttpError(409, 'Пользователь с таким email уже есть');
  const info = db.prepare('INSERT INTO users (email, password, name) VALUES (?, ?, ?)')
    .run(email, bcrypt.hashSync(password, 10), String(req.body.name || '').trim());
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ...publicUser(user), token: `Bearer ${signToken(user)}` });
});

// localhost:5000/api/auth/login
router.post('/login', limiter, (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(String(req.body.password || ''), user.password))
    throw new HttpError(401, 'Неверный email или пароль');
  res.json({ token: `Bearer ${signToken(user)}`, user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user) throw new HttpError(401, 'Пользователь не найден');
  res.json(publicUser(user));
});

router.put('/me', requireAuth, (req, res) => {
  db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?')
    .run(String(req.body.name || '').trim(), String(req.body.phone || '').trim(), req.user.id);
  res.json(publicUser(db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)));
});

export default router;
