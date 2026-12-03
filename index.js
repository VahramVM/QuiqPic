import { app } from './app.js';
import { config } from './config/config.js';
import { paymentMode } from './services/payments.js';

app.listen(config.port, () => {
  console.log(`QuiqPic запущен: http://localhost:${config.port}  (оплата: ${paymentMode === 'demo' ? 'демо-режим' : 'Stripe'})`);
});
