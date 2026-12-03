import Stripe from 'stripe';
import { config } from '../config/config.js';

export const stripe = config.stripeKey ? new Stripe(config.stripeKey) : null;
/** 'stripe' — настоящая оплата картой, 'demo' — тестовая форма без денег */
export const paymentMode = stripe ? 'stripe' : 'demo';

// Валюты Stripe без копеек (сумма передаётся как есть)
const ZERO_DECIMAL = ['bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'ugx', 'vnd', 'vuv', 'xaf', 'xof', 'xpf'];
const minor = (amount) => (ZERO_DECIMAL.includes(config.currency) ? amount : amount * 100);

export async function createCheckout(order, returnBase) {
  return stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: order.email,
    client_reference_id: String(order.id),
    metadata: { orderId: String(order.id) },
    line_items: [
      {
        quantity: order.qty,
        price_data: {
          currency: config.currency,
          unit_amount: minor(order.unitPrice),
          product_data: { name: `${order.productName} — ${order.size}, ${order.format}` },
        },
      },
      ...(order.shipping > 0 ? [{
        quantity: 1,
        price_data: { currency: config.currency, unit_amount: minor(order.shipping), product_data: { name: 'Доставка' } },
      }] : []),
    ],
    success_url: `${returnBase}/orders/${order.id}?key=${order.accessKey}&paid=1`,
    cancel_url: `${returnBase}/orders/${order.id}?key=${order.accessKey}&cancelled=1`,
  });
}
