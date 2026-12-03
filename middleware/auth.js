import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export const signToken = (user) =>
  jwt.sign({ userId: user.id, role: user.role, email: user.email }, config.jwtSecret, { expiresIn: '30d' });

/** Читает токен "Bearer ..." если он есть; гостям не мешает. */
export function optionalAuth(req, _res, next) {
  const h = req.headers.authorization || '';
  if (h.startsWith('Bearer ')) {
    try {
      const p = jwt.verify(h.slice(7), config.jwtSecret);
      req.user = { id: p.userId, role: p.role, email: p.email };
    } catch { /* просрочен или неверный — считаем гостем */ }
  }
  next();
}

export function requireAuth(req, res, next) {
  optionalAuth(req, res, () => {
    if (!req.user) return next(new HttpError(401, 'Войдите в аккаунт'));
    next();
  });
}

export function requireAdmin(req, res, next) {
  requireAuth(req, res, (err) => {
    if (err) return next(err);
    if (req.user.role !== 'admin') return next(new HttpError(403, 'Доступ только для администратора'));
    next();
  });
}
