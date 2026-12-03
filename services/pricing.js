import { db, getSetting } from '../db/db.js';
import { HttpError } from '../middleware/auth.js';

/** Считает цену заказа на сервере — цене из браузера доверять нельзя. */
export function priceOrder({ productId, brandName, color, size, format, qty }) {
  const product = db.prepare('SELECT * FROM products WHERE id = ? AND active = 1').get(Number(productId));
  if (!product) throw new HttpError(400, 'Выберите изделие');
  const colors = JSON.parse(product.hex);
  const sizes = JSON.parse(product.size);
  if (!color || !/^#?[0-9a-z]{3,20}$/i.test(String(color))) throw new HttpError(400, 'Выберите цвет');
  if (colors.length && !colors.map((c) => c.toLowerCase()).includes(String(color).toLowerCase()))
    throw new HttpError(400, 'Этого цвета нет для выбранного изделия');
  if (!(size in sizes) || sizes[size] === true) throw new HttpError(400, 'Этого размера нет в наличии');

  const fmt = db.prepare('SELECT * FROM formats WHERE format = ?').get(String(format || 'A4'));
  if (!fmt) throw new HttpError(400, 'Неизвестный формат печати');

  let brand = null;
  if (brandName) {
    brand = db.prepare('SELECT * FROM brands WHERE name = ? AND active = 1').get(String(brandName));
    if (!brand) throw new HttpError(400, 'Бренд не найден');
    const bSizes = JSON.parse(brand.size || '{}');
    if (Object.keys(bSizes).length && (!(size in bSizes) || bSizes[size] === true))
      throw new HttpError(400, `У бренда ${brand.name} нет размера ${size}`);
    const bColors = JSON.parse(brand.product_color || '[]').map((c) => c.toLowerCase());
    if (bColors.length && !bColors.includes(String(color).toLowerCase()))
      throw new HttpError(400, `У бренда ${brand.name} нет этого цвета`);
  }
  const count = Math.min(Math.max(parseInt(qty) || 1, 1), 50);
  const unitPrice = product.price + fmt.price + (brand?.price_extra || 0);
  const subtotal = unitPrice * count;
  const freeFrom = Number(getSetting('free_shipping_from') || 0);
  const shipping = freeFrom && subtotal >= freeFrom ? 0 : Number(getSetting('shipping_price') || 0);
  return { product, brand, format: fmt.format, qty: count, unitPrice, subtotal, shipping, total: subtotal + shipping };
}
