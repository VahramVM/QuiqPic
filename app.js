import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config/config.js';
import './db/db.js';
import authRoutes from './routes/auth.js';
import catalogRoutes from './routes/catalog.js';
import orderRoutes, { stripeWebhook } from './routes/orders.js';
import adminRoutes from './routes/admin.js';
import { optionalAuth } from './middleware/auth.js';

export const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' }, crossOriginEmbedderPolicy: false }));
app.use(cors({ origin: config.corsOrigins.includes('*') ? true : config.corsOrigins }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Вебхуку Stripe нужно "сырое" тело запроса — подключаем до express.json
app.post('/api/payments/webhook', ...stripeWebhook);
// Картинки дизайна из редактора приходят как data:URL — отсюда большой лимит
app.use(express.json({ limit: '30mb' }));

// Загруженные файлы. SVG отдаём в "песочнице", чтобы встроенные скрипты не выполнялись
app.use('/uploads', express.static(config.uploadsDir, {
  maxAge: '7d',
  setHeaders: (res) => res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; font-src data:; sandbox"),
}));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', optionalAuth, catalogRoutes);
app.use('/api', (_req, res) => res.status(404).json({ message: 'Не найдено' }));

// Собранный Angular-клиент (npm run client:build) — сайт и API на одном адресе
if (fs.existsSync(path.join(config.webDir, 'index.html'))) {
  app.use(express.static(config.webDir, { index: false, maxAge: '1h' }));
  app.get('/{*splat}', (_req, res) => res.sendFile(path.join(config.webDir, 'index.html')));
}

// Ошибки. Ответ { message } — так их читает Angular-клиент
app.use((err, _req, res, _next) => {
  let status = err.status || err.statusCode || 500;
  if (err.code === 'LIMIT_FILE_SIZE') status = 413;
  if (err.type === 'entity.too.large') status = 413;
  if (status >= 500) console.error(err);
  res.status(status).json({ success: false, message: status >= 500 ? 'Ошибка сервера, попробуйте позже' : err.message });
});
