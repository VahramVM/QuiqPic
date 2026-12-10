/**
 * «Принт по рельефу»: картинка на футболке слегка изгибается по складкам ткани
 * и берёт на себя её тени и блики, как настоящая печать на фото.
 *
 * Карта строится из трафарета (или фото на модели) в кадре 360×460:
 *  - h  — сглаженная яркость ткани (высота рельефа);
 *  - dx, dy — смещение пикселей принта (градиент h);
 *  - k  — множитель яркости для принта (<1 тень, >1 блик).
 */
const MW = 360, MH = 460;

function blur(a: Float32Array, w: number, h: number, r: number, m?: Float32Array) {
  const tmp = new Float32Array(a.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let k = -r; k <= r; k++) {
        const xx = x + k;
        if (xx < 0 || xx >= w) { continue; }
        const i = y * w + xx, wt = m ? m[i] : 1;
        s += a[i] * wt; n += wt;
      }
      tmp[y * w + x] = n ? s / n : a[y * w + x];
    }
  }
  const mm = m ? (() => { const t = new Float32Array(m.length); t.set(m); return t; })() : null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let k = -r; k <= r; k++) {
        const yy = y + k;
        if (yy < 0 || yy >= h) { continue; }
        const i = yy * w + x, wt = mm ? mm[i] : 1;
        s += tmp[i] * wt; n += wt;
      }
      a[y * w + x] = n ? s / n : a[y * w + x];
    }
  }
}

function pct(vals: Float32Array, mask: Float32Array, p: number): number {
  const hist = new Uint32Array(512);
  let cnt = 0;
  for (let i = 0; i < vals.length; i++) {
    if (mask[i] > 0.5) { hist[Math.max(0, Math.min(511, Math.round(vals[i] * 2)))]++; cnt++; }
  }
  let acc = 0;
  for (let v = 0; v < 512; v++) { acc += hist[v]; if (acc >= cnt * p) { return v / 2; } }
  return 255;
}

export class PrintWarp {
  dx = new Float32Array(MW * MH);
  dy = new Float32Array(MW * MH);
  k = new Float32Array(MW * MH);
  /** есть ли вообще рельеф (у плоских трафаретов его нет) */
  hasRelief = false;

  /**
   * @param src трафарет или фото
   * @param mask функция «пиксель i — футболка?» в кадре 360×460
   * @param shade добавлять ли тени на принт (у фото на модели тени уже даёт слой multiply)
   */
  constructor(lum: Float32Array, mask: Float32Array, shade = true) {
    const n = MW * MH;
    const h = new Float32Array(n); h.set(lum);
    blur(h, MW, MH, 1, mask);
    const med = Math.max(20, pct(h, mask, 0.6));
    const lo = pct(h, mask, 0.04);
    const depth = 1 - lo / med;
    this.hasRelief = depth > 0.05;

    // тени/блики на принте: глубокие складки ≈ -55%, блики до +15%
    const gain = this.hasRelief ? Math.min(3, 0.55 / depth) : 0;
    for (let i = 0; i < n; i++) {
      if (mask[i] < 0.5 || !shade) { this.k[i] = 1; continue; }
      const r = h[i] / med - 1;
      this.k[i] = Math.max(0.42, Math.min(1.18, 1 + r * gain));
    }

    // смещение: градиент более гладкой «высоты»
    const g = new Float32Array(n); g.set(lum);
    blur(g, MW, MH, 6, mask); blur(g, MW, MH, 5, mask);
    const gx = new Float32Array(n), gy = new Float32Array(n);
    const mags: number[] = [];
    for (let y = 1; y < MH - 1; y++) {
      for (let x = 1; x < MW - 1; x++) {
        const i = y * MW + x;
        if (mask[i] < 0.5) { continue; }
        gx[i] = (g[i + 1] - g[i - 1]) / 2 / med;
        gy[i] = (g[i + MW] - g[i - MW]) / 2 / med;
        if ((i & 7) === 0) { mags.push(Math.hypot(gx[i], gy[i])); }
      }
    }
    mags.sort((a, b) => a - b);
    const p95 = mags.length ? mags[Math.floor(mags.length * 0.95)] : 0;
    // самые крутые складки сдвигают принт примерно на 7 px кадра
    const amp = this.hasRelief && p95 > 1e-4 ? 7 / p95 : 0;
    for (let i = 0; i < n; i++) {
      this.dx[i] = Math.max(-11, Math.min(11, gx[i] * amp));
      this.dy[i] = Math.max(-11, Math.min(11, gy[i] * amp));
    }
  }

  /** Из трафарета: ткань — полупрозрачная часть (alpha < 200), рельеф — как трафарет выглядит на сером */
  static fromStencil(img: CanvasImageSource): PrintWarp {
    const c = document.createElement('canvas');
    c.width = MW; c.height = MH;
    const ctx = c.getContext('2d', { willReadFrequently: true } as any) as CanvasRenderingContext2D;
    ctx.drawImage(img, 0, 0, MW, MH);
    const a = ctx.getImageData(0, 0, MW, MH).data;
    const lum = new Float32Array(MW * MH), mask = new Float32Array(MW * MH);
    for (let i = 0, p = 0; i < lum.length; i++, p += 4) {
      const al = a[p + 3] / 255;
      const l = 0.299 * a[p] + 0.587 * a[p + 1] + 0.114 * a[p + 2];
      lum[i] = l * al + 128 * (1 - al);
      mask[i] = a[p + 3] < 200 ? 1 : 0;
    }
    return new PrintWarp(lum, mask, true);
  }

  /** Из фото на модели и маски футболки (тени уже даёт слой multiply — только изгиб) */
  static fromPhoto(photo: CanvasImageSource, maskImg: CanvasImageSource): PrintWarp {
    const read = (s: CanvasImageSource) => {
      const c = document.createElement('canvas');
      c.width = MW; c.height = MH;
      const ctx = c.getContext('2d', { willReadFrequently: true } as any) as CanvasRenderingContext2D;
      ctx.drawImage(s, 0, 0, MW, MH);
      return ctx.getImageData(0, 0, MW, MH).data;
    };
    const p = read(photo), m = read(maskImg);
    const lum = new Float32Array(MW * MH), mask = new Float32Array(MW * MH);
    for (let i = 0, q = 0; i < lum.length; i++, q += 4) {
      lum[i] = 0.299 * p[q] + 0.587 * p[q + 1] + 0.114 * p[q + 2];
      mask[i] = m[q + 3] > 128 ? 1 : 0;
    }
    return new PrintWarp(lum, mask, false);
  }

  /**
   * Изгибает и затеняет уже нарисованный принт.
   * @param src холст с одними объектами принта (прозрачный фон)
   * @param bx,by,bw,bh область в пикселях src, где есть принт
   * @param frameW,frameH сколько пикселей src приходится на весь кадр футболки
   */
  apply(src: HTMLCanvasElement, bx: number, by: number, bw: number, bh: number, frameW: number, frameH: number): void {
    const ctx = src.getContext('2d', { willReadFrequently: true } as any) as CanvasRenderingContext2D;
    const W = src.width, H = src.height;
    bx = Math.max(0, Math.floor(bx)); by = Math.max(0, Math.floor(by));
    bw = Math.min(W - bx, Math.ceil(bw)); bh = Math.min(H - by, Math.ceil(bh));
    if (bw <= 0 || bh <= 0) { return; }
    // берём с запасом на смещение
    const pad = Math.ceil(12 * frameW / MW);
    const sx0 = Math.max(0, bx - pad), sy0 = Math.max(0, by - pad);
    const sw = Math.min(W - sx0, bw + pad * 2), sh = Math.min(H - sy0, bh + pad * 2);
    const inp = ctx.getImageData(sx0, sy0, sw, sh).data;
    const out = ctx.createImageData(sw, sh);
    const o = out.data;
    const fx = MW / frameW, fy = MH / frameH, ux = frameW / MW, uy = frameH / MH;

    for (let y = 0; y < sh; y++) {
      const my = Math.min(MH - 1, Math.max(0, Math.floor((y + sy0) * fy)));
      for (let x = 0; x < sw; x++) {
        const mx = Math.min(MW - 1, Math.max(0, Math.floor((x + sx0) * fx)));
        const mi = my * MW + mx;
        // откуда брать пиксель (билинейно)
        const px = x - this.dx[mi] * ux, py = y - this.dy[mi] * uy;
        const x0 = Math.floor(px), y0 = Math.floor(py), tx = px - x0, ty = py - y0;
        const q = (y * sw + x) * 4;
        if (x0 < 0 || y0 < 0 || x0 >= sw - 1 || y0 >= sh - 1) { o[q + 3] = 0; continue; }
        const i00 = (y0 * sw + x0) * 4, i10 = i00 + 4, i01 = i00 + sw * 4, i11 = i01 + 4;
        const w00 = (1 - tx) * (1 - ty), w10 = tx * (1 - ty), w01 = (1 - tx) * ty, w11 = tx * ty;
        const a = inp[i00 + 3] * w00 + inp[i10 + 3] * w10 + inp[i01 + 3] * w01 + inp[i11 + 3] * w11;
        if (a < 0.5) { o[q + 3] = 0; continue; }
        const k = this.k[mi];
        for (let c = 0; c < 3; c++) {
          // premultiplied-усреднение, чтобы края не темнели
          let v = (inp[i00 + c] * inp[i00 + 3] * w00 + inp[i10 + c] * inp[i10 + 3] * w10
                 + inp[i01 + c] * inp[i01 + 3] * w01 + inp[i11 + c] * inp[i11 + 3] * w11) / a;
          v = k <= 1 ? v * k : v + (255 - v) * (k - 1);
          o[q + c] = v;
        }
        o[q + 3] = a;
      }
    }
    ctx.putImageData(out, sx0, sy0);
  }
}
