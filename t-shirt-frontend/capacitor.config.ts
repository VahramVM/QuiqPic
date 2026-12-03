import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Android-приложение QuiqPic (Capacitor).
 *
 * Приложение открывает ваш опубликованный сайт — так в нём всегда актуальная версия,
 * а заказы, оплата и картинки работают так же, как на сайте.
 * Перед сборкой для Play Store укажите адрес сайта:
 *   CAP_SERVER_URL=https://ваш-домен.am npx cap sync android
 * Для проверки в эмуляторе Android с локальным сервером: CAP_SERVER_URL=http://10.0.2.2:5000
 */
const serverUrl = process.env['CAP_SERVER_URL'] || 'https://quiqpic.example.com';

const config: CapacitorConfig = {
  appId: 'am.quiqpic.app',
  appName: 'QuiqPic',
  webDir: 'dist/client/browser',
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith('http://'),
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
