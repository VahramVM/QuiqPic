import os from 'node:os';
import { app } from './app.js';
import { config } from './config/config.js';
import { paymentMode } from './services/payments.js';

// Слушаем все сетевые адреса, чтобы сайт открывался и с телефона в той же Wi-Fi сети
app.listen(config.port, '0.0.0.0', () => {
  console.log(`QuiqPic запущен: http://localhost:${config.port}  (оплата: ${paymentMode === 'demo' ? 'демо-режим' : 'Stripe'})`);
  const lan = Object.values(os.networkInterfaces()).flat()
    .filter((a) => a && a.family === 'IPv4' && !a.internal)
    .map((a) => `http://${a.address}:${config.port}`);
  if (lan.length) {
    console.log('С телефона (та же Wi-Fi сеть):');
    lan.forEach((u) => console.log('  ' + u));
  }
});
