/**
 * Фото футболки на модели: автоматическое выделение футболки и перекраска с сохранением теней и фактуры.
 *
 * Как устроено:
 *  - маска: белое = футболка. Строится заливкой от груди по светлым ненасыщенным пикселям
 *    без резких перепадов яркости (так заливка не уходит на кожу, волосы и фон);
 *  - карта теней: яркость исходной белой футболки, нормированная к «обычному» белому.
 *    Её накладываем режимом multiply поверх цвета И поверх принта — складки ложатся на обоих;
 *  - фон холста: исходное фото, где футболка залита выбранным цветом (+ лёгкие блики для тёмных цветов).
 */

/** Кадр, под который выровнены все трафареты редактора */
export const FRAME_W = 360;
export const FRAME_H = 460;
/** Разрешение, в котором храним фото и маску (3× кадра) */
export const STORE_W = FRAME_W * 3;
export const STORE_H = FRAME_H * 3;

const lumOf = (r: number, g: number, b: number) => 0.299 * r + 0.587 * g + 0.114 * b;

export interface MaskOptions {
  /** 0..100 — насколько смело заливка идёт по складкам и теням */
  tolerance: number;
}

/** Быстрое размытие яркости 3×3, чтобы фактура ткани не обрывала заливку */
function smoothLum(data: Uint8ClampedArray, w: number, h: number): Float32Array {
  const L = new Float32Array(w * h);
  for (let i = 0, p = 0; i < L.length; i++, p += 4) { L[i] = lumOf(data[p], data[p + 1], data[p + 2]); }
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= h) { continue; }
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx; if (xx < 0 || xx >= w) { continue; }
          sum += L[yy * w + xx]; n++;
        }
      }
      out[y * w + x] = sum / n;
    }
  }
  return out;
}

/**
 * Заливка от точки (x, y). Возвращает 0/1 для каждого пикселя.
 * Идём к соседу, если он не слишком цветной, не слишком тёмный и яркость меняется плавно.
 */
export function floodSelect(img: ImageData, sx: number, sy: number, opts: MaskOptions, L?: Float32Array): Uint8Array {
  const { width: w, height: h, data } = img;
  const lum = L || smoothLum(data, w, h);
  const tol = Math.max(0, Math.min(100, opts.tolerance));
  sx = Math.max(0, Math.min(w - 1, Math.round(sx)));
  sy = Math.max(0, Math.min(h - 1, Math.round(sy)));

  // Средние значения вокруг стартовой точки
  let seedL = 0, seedC = 0, n = 0;
  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      const x = sx + dx, y = sy + dy;
      if (x < 0 || y < 0 || x >= w || y >= h) { continue; }
      const p = (y * w + x) * 4;
      seedL += lum[y * w + x];
      seedC += Math.max(data[p], data[p + 1], data[p + 2]) - Math.min(data[p], data[p + 1], data[p + 2]);
      n++;
    }
  }
  seedL /= n; seedC /= n;

  const step = 3 + tol * 0.22;                 // допустимый перепад яркости между соседями
  const maxC = seedC + 14 + tol * 0.45;        // насколько цветным может быть пиксель футболки
  const minL = seedL * (0.62 - tol * 0.0045);  // самые тёмные складки
  const edge = step * 2.2;                     // перепад, который считаем краем футболки

  const out = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0;
  const start = sy * w + sx;
  out[start] = 1; stack[top++] = start;
  while (top) {
    const i = stack[--top];
    const x = i % w, y = (i - x) / w;
    const li = lum[i];
    const nb = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
    for (const j of nb) {
      if (j < 0 || out[j]) { continue; }
      const lj = lum[j];
      if (lj < minL || Math.abs(lj - li) > step) { continue; }
      // Мягкий край (размытый контур футболки на фоне) по соседям не виден — смотрим перепад на 5 пикселей
      const jx = j % w, jy = (j - jx) / w;
      const ex = jx >= 2 && jx < w - 2 ? Math.abs(lum[j + 2] - lum[j - 2]) : 0;
      const ey = jy >= 2 && jy < h - 2 ? Math.abs(lum[j + 2 * w] - lum[j - 2 * w]) : 0;
      if (Math.max(ex, ey) > edge) { continue; }
      const p = j * 4;
      const c = Math.max(data[p], data[p + 1], data[p + 2]) - Math.min(data[p], data[p + 1], data[p + 2]);
      if (c > maxC) { continue; }
      out[j] = 1; stack[top++] = j;
    }
  }
  return out;
}

/** Закрываем дырки внутри футболки (логотип, тени) и сглаживаем край */
export function cleanMask(bin: Uint8Array, w: number, h: number, radius = 2): Uint8ClampedArray {
  // 1) дырки: всё, что не достижимо снаружи по «не-футболке», становится футболкой
  const outside = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let top = 0;
  const push = (i: number) => { if (!bin[i] && !outside[i]) { outside[i] = 1; stack[top++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (top) {
    const i = stack[--top];
    const x = i % w, y = (i - x) / w;
    if (x > 0) { push(i - 1); } if (x < w - 1) { push(i + 1); }
    if (y > 0) { push(i - w); } if (y < h - 1) { push(i + w); }
  }
  let m = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) { m[i] = outside[i] ? 0 : 1; }

  // 2) закрытие: расширить и сузить — убирает рваный край от фактуры
  const morph = (src: Uint8Array, grow: boolean, r = radius) => {
    const tmp = new Uint8Array(w * h), dst = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = grow ? 0 : 1;
        for (let d = -r; d <= r; d++) {
          const xx = Math.max(0, Math.min(w - 1, x + d));
          const s = src[y * w + xx];
          if (grow ? s : !s) { v = grow ? 1 : 0; break; }
        }
        tmp[y * w + x] = v;
      }
    }
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let v = grow ? 0 : 1;
        for (let d = -r; d <= r; d++) {
          const yy = Math.max(0, Math.min(h - 1, y + d));
          const s = tmp[yy * w + x];
          if (grow ? s : !s) { v = grow ? 1 : 0; break; }
        }
        dst[y * w + x] = v;
      }
    }
    return dst;
  };
  m = morph(morph(m, true), false);
  // заливка останавливается чуть раньше мягкого контура — добираем 2 пикселя, иначе по краю светлая кайма
  m = morph(m, true, 2);

  // 3) мягкий край в 1 пиксель
  const a = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const yy = y + dy; if (yy < 0 || yy >= h) { continue; }
        for (let dx = -1; dx <= 1; dx++) {
          const xx = x + dx; if (xx < 0 || xx >= w) { continue; }
          sum += m[yy * w + xx]; n++;
        }
      }
      a[y * w + x] = Math.round((sum / n) * 255);
    }
  }
  return a;
}

/** Автоматическая маска: заливка от груди и от двух рукавов, затем чистка */
export function autoMask(img: ImageData, opts: MaskOptions, seeds?: { x: number; y: number }[]): Uint8ClampedArray {
  const { width: w, height: h } = img;
  const L = smoothLum(img.data, w, h);
  const pts = seeds?.length ? seeds : [{ x: w * 0.5, y: h * 0.42 }, { x: w * 0.5, y: h * 0.62 }];
  const bin = new Uint8Array(w * h);
  for (const s of pts) {
    const part = floodSelect(img, s.x, s.y, opts, L);
    for (let i = 0; i < bin.length; i++) { if (part[i]) { bin[i] = 1; } }
  }
  return cleanMask(bin, w, h);
}

/** Маска (0..255) → PNG-холст: белое = футболка, прозрачное = всё остальное */
export function maskToCanvas(mask: Uint8ClampedArray, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let i = 0, p = 0; i < mask.length; i++, p += 4) {
    img.data[p] = img.data[p + 1] = img.data[p + 2] = 255;
    img.data[p + 3] = mask[i];
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

export function parseHex(hex: string): [number, number, number] {
  let h = String(hex || '#ffffff').trim().replace('#', '');
  if (h.length === 3) { h = h.split('').map((c) => c + c).join(''); }
  const n = parseInt(h.slice(0, 6), 16);
  if (!Number.isFinite(n)) { return [255, 255, 255]; }
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Не удалось загрузить ' + src));
    img.src = src;
  });
}

/**
 * Готовит слои для редактора: фон (фото с перекрашенной футболкой) и карту теней.
 */
export class MockupRenderer {
  readonly shade: HTMLCanvasElement;
  private photo: Uint8ClampedArray;
  private alpha: Uint8ClampedArray;
  private s: Float32Array;
  private bg: HTMLCanvasElement;

  constructor(photoEl: CanvasImageSource, maskEl: CanvasImageSource, readonly w = FRAME_W * 2, readonly h = FRAME_H * 2) {
    const read = (src: CanvasImageSource) => {
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d', { willReadFrequently: true } as any) as CanvasRenderingContext2D;
      ctx.drawImage(src, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h).data;
    };
    this.photo = read(photoEl);
    const m = read(maskEl);
    this.alpha = new Uint8ClampedArray(w * h);
    for (let i = 0; i < this.alpha.length; i++) { this.alpha[i] = m[i * 4 + 3]; }

    // Яркость футболки и «обычный белый» (85-й процентиль), чтобы тени были относительными
    const L = new Float32Array(w * h);
    const hist = new Uint32Array(256);
    let count = 0;
    for (let i = 0, p = 0; i < L.length; i++, p += 4) {
      L[i] = lumOf(this.photo[p], this.photo[p + 1], this.photo[p + 2]);
      if (this.alpha[i] > 128) { hist[Math.min(255, Math.round(L[i]))]++; count++; }
    }
    let lref = 235, acc = 0;
    for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc >= count * 0.85) { lref = Math.max(60, v); break; } }
    this.s = new Float32Array(w * h);
    for (let i = 0; i < L.length; i++) { this.s[i] = L[i] / lref; }

    // Карта теней: серый = яркость ткани, прозрачность = маска
    this.shade = document.createElement('canvas');
    this.shade.width = w; this.shade.height = h;
    const sctx = this.shade.getContext('2d');
    const simg = sctx.createImageData(w, h);
    for (let i = 0, p = 0; i < this.s.length; i++, p += 4) {
      const g = Math.round(Math.min(1, this.s[i]) * 255);
      simg.data[p] = simg.data[p + 1] = simg.data[p + 2] = g;
      simg.data[p + 3] = this.alpha[i];
    }
    sctx.putImageData(simg, 0, 0);

    this.bg = document.createElement('canvas');
    this.bg.width = w; this.bg.height = h;
  }

  /** Фото, где футболка залита цветом. Тени добавит карта теней (multiply) поверх. */
  render(color: string): HTMLCanvasElement {
    const [r, g, b] = parseHex(color);
    const dark = 1 - lumOf(r, g, b) / 255;
    const ctx = this.bg.getContext('2d');
    const img = ctx.createImageData(this.w, this.h);
    const out = img.data, src = this.photo;
    for (let i = 0, p = 0; i < this.alpha.length; i++, p += 4) {
      const a = this.alpha[i] / 255;
      if (a === 0) {
        out[p] = src[p]; out[p + 1] = src[p + 1]; out[p + 2] = src[p + 2]; out[p + 3] = 255;
        continue;
      }
      const s = this.s[i];
      // На тёмной ткани складки видны как светлые гребни — добавляем их от яркости исходного фото
      const lift = dark * 0.2 * Math.min(1.15, s) ** 3 + Math.max(0, s - 1) * 0.9;
      const cr = r + (255 - r) * lift, cg = g + (255 - g) * lift, cb = b + (255 - b) * lift;
      out[p] = src[p] * (1 - a) + cr * a;
      out[p + 1] = src[p + 1] * (1 - a) + cg * a;
      out[p + 2] = src[p + 2] * (1 - a) + cb * a;
      out[p + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return this.bg;
  }

  static async load(photoUrl: string, maskUrl: string): Promise<MockupRenderer> {
    const [photo, mask] = await Promise.all([loadImage(photoUrl), loadImage(maskUrl)]);
    return new MockupRenderer(photo, mask);
  }
}
