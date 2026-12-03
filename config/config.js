import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const config = {
  root,
  port: Number(process.env.PORT || 5000),
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
  dbFile: path.resolve(root, process.env.DB_FILE || './data/quiqpic.db'),
  uploadsDir: path.resolve(root, 'uploads'),
  webDir: path.resolve(root, process.env.WEB_DIR || 't-shirt-frontend/dist/client/browser'),
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:4200',
  corsOrigins: (process.env.CORS_ORIGINS || '*').split(',').map((s) => s.trim()).filter(Boolean),
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@quiqpic.local').toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || 'admin12345',
  currency: (process.env.CURRENCY || 'amd').toLowerCase(),
  currencySymbol: process.env.CURRENCY_SYMBOL || '֏',
  stripeKey: process.env.STRIPE_SECRET_KEY || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
  shopEmail: process.env.SHOP_EMAIL || '',
};

if (process.env.NODE_ENV === 'production' && config.jwtSecret === 'dev-only-secret') {
  console.warn('ВНИМАНИЕ: задайте JWT_SECRET в .env перед запуском в продакшене!');
}
