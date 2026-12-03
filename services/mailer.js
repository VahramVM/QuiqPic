import nodemailer from 'nodemailer';
import path from 'node:path';
import { config } from '../config/config.js';

const transporter = config.smtp.host && config.smtp.user
  ? nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465,
      auth: { user: config.smtp.user, pass: config.smtp.pass },
    })
  : null;

/** Письмо магазину о новом/оплаченном заказе с макетом и файлом для печати. Без SMTP — просто пропускаем. */
export async function notifyShop(order, subject) {
  if (!transporter || !config.shopEmail) return;
  try {
    await transporter.sendMail({
      from: config.smtp.user,
      to: config.shopEmail,
      subject: `${subject} №${order.id}`,
      html: `<h2>Заказ №${order.id}</h2>
        <p><b>${order.productName}</b> ${order.brandName ? '(' + order.brandName + ')' : ''}, цвет ${order.color}, размер ${order.size}, формат ${order.format}, ${order.qty} шт.</p>
        <p>Сумма: ${order.total} ${config.currencySymbol} — ${order.paymentMethod === 'cash' ? 'оплата при получении' : 'картой'} (${order.paymentStatus})</p>
        <p>${order.customerName}, ${order.phone}, ${order.email}<br>${order.city}, ${order.address}</p>
        <p>${order.comment || ''}</p>`,
      attachments: [
        { filename: `order-${order.id}-mockup.png`, path: path.join(config.root, order.mockupUrl) },
        { filename: `order-${order.id}-print.svg`, path: path.join(config.root, order.printUrl) },
      ],
    });
  } catch (e) {
    console.error('Не удалось отправить письмо:', e.message);
  }
}
