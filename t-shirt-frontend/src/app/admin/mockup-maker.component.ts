import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnDestroy, Output, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from './admin.service';
import { Material } from '../shared/classes/material.service';
import {
  FRAME_H, FRAME_W, MockupRenderer, STORE_H, STORE_W, autoMask, cleanMask, floodSelect, loadImage, maskToCanvas,
} from '../shared/mockup/mockup-engine';

type Tool = 'move' | 'fill' | 'add' | 'erase';

/**
 * Фото на модели: загрузка фото, выравнивание под кадр редактора,
 * автоматическое выделение футболки (с ручной правкой) и проверка перекраски.
 */
@Component({
  selector: 'app-mockup-maker',
  standalone: true,
  imports: [FormsModule],
  styleUrls: ['./admin.scss'],
  template: `
  <div class="panel mk">
    <div class="mk-head">
      <b>Фото на модели — {{ product?.name }}</b>
      <button class="btn-flat" (click)="closed.emit()">Закрыть</button>
    </div>

    @if (product?.mockups?.length) {
      <div class="mk-list">
        @for (m of product.mockups; track m.id) {
          <div class="mk-item">
            <img [src]="m.photo" alt="">
            <span>{{ brandName(m.brandId) }}</span>
            <button class="btn-flat btn-small red-text" (click)="remove(m)" title="Удалить фото">
              <i class="material-icons">delete</i>
            </button>
          </div>
        }
      </div>
    }

    <p class="hint">
      Нужна фотография модели в <b>белой или светло-серой</b> футболке этого бренда, лицом к камере, при ровном свете.
      Программа сама выделит футболку и сделает её «прозрачной» для смены цвета — тени, складки и фактура сохранятся.
    </p>

    <div class="mk-row">
      <label class="mk-field">Для какого бренда
        <select class="browser-default" [(ngModel)]="brandId">
          <option [ngValue]="null">Все бренды</option>
          @for (b of brands; track b.id) { <option [ngValue]="b.id">{{ b.name }}</option> }
        </select>
      </label>
      <label class="mk-field">Фото
        <input type="file" accept="image/jpeg,image/png,image/webp" (change)="onFile($event)">
      </label>
    </div>

    <div class="mk-work" [class.hidden]="!photo">
      <div class="mk-col">
        <div class="mk-tools">
          @for (t of tools; track t.id) {
            <button type="button" class="btn-small" [class.teal]="tool === t.id" [class.grey]="tool !== t.id"
                    [class.lighten-1]="tool !== t.id" (click)="tool = t.id" [title]="t.hint">
              <i class="material-icons left">{{ t.icon }}</i>{{ t.label }}
            </button>
          }
        </div>
        <canvas #view class="mk-canvas" [class.move]="tool === 'move'"
                (pointerdown)="down($event)" (pointermove)="drag($event)" (pointerup)="up()" (pointerleave)="up()"
                (wheel)="wheel($event)"></canvas>
        <div class="mk-sliders">
          <label>Масштаб фото <input type="range" min="0.2" max="3" step="0.01" [(ngModel)]="zoom" (ngModelChange)="layout()"></label>
          <label>Чувствительность выделения <input type="range" min="0" max="100" [(ngModel)]="tolerance" (ngModelChange)="detectSoon()"></label>
          <label>Размер кисти <input type="range" min="6" max="120" [(ngModel)]="brush"></label>
          <label class="mk-check"><input type="checkbox" class="filled-in" [(ngModel)]="showGuide" (ngModelChange)="draw()"><span>Показать трафарет изделия для выравнивания</span></label>
        </div>
        <button type="button" class="btn-small grey lighten-1" (click)="detect()"><i class="material-icons left">auto_fix_high</i>Найти футболку заново</button>
      </div>

      <div class="mk-col">
        <b>Проверка: так увидит покупатель</b>
        <canvas #preview class="mk-canvas"></canvas>
        <div class="swatches">
          @for (c of colors; track c) {
            <span class="sw" [style.background]="c" [class.sw-on]="c === color" (click)="color = c; renderPreview()" [title]="c"></span>
          }
        </div>
        <button class="btn teal" (click)="save()" [disabled]="busy || !photo">
          <i class="material-icons left">save</i>Сохранить фото на модели
        </button>
      </div>
    </div>
  </div>`,
  styles: [`
    .mk-head { display: flex; justify-content: space-between; align-items: center; }
    .mk-list { display: flex; gap: 10px; flex-wrap: wrap; margin: 8px 0; }
    .mk-item { display: flex; flex-direction: column; align-items: center; gap: 2px; font-size: 12px; }
    .mk-item img { width: 72px; height: 92px; object-fit: cover; border-radius: 6px; border: 1px solid #ddd; }
    .mk-row { display: flex; gap: 16px; flex-wrap: wrap; align-items: flex-end; margin: 8px 0 16px; }
    .mk-field { display: flex; flex-direction: column; gap: 4px; color: #455a64; font-size: 13px; min-width: 220px; }
    .mk-work { display: flex; gap: 24px; flex-wrap: wrap; }
    .mk-work.hidden { display: none; }
    .mk-col { display: flex; flex-direction: column; gap: 10px; width: 360px; max-width: 100%; }
    .mk-canvas { width: 360px; max-width: 100%; aspect-ratio: 360 / 460; border-radius: 8px; border: 1px solid #ddd;
      background: repeating-conic-gradient(#eee 0 25%, #fff 0 50%) 0 0 / 16px 16px; touch-action: none; cursor: crosshair; }
    .mk-canvas.move { cursor: grab; }
    .mk-tools { display: flex; gap: 6px; flex-wrap: wrap; }
    .mk-sliders label { display: block; font-size: 13px; color: #455a64; }
    .mk-sliders input[type=range] { border: none; margin: 4px 0 8px; }
    .mk-check { margin: 4px 0; }
    .sw-on { box-shadow: 0 0 0 2px #fff, 0 0 0 4px #26a69a; }
  `],
})
export class MockupMakerComponent implements AfterViewInit, OnDestroy {
  private api = inject(AdminService);

  @Input() product: any;
  @Input() brands: any[] = [];
  @Output() saved = new EventEmitter<any>();
  @Output() closed = new EventEmitter<void>();

  @ViewChild('view') viewRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('preview') previewRef!: ElementRef<HTMLCanvasElement>;

  tools: { id: Tool; label: string; icon: string; hint: string }[] = [
    { id: 'move', label: 'Двигать', icon: 'open_with', hint: 'Перетащите фото, колесо мыши — масштаб' },
    { id: 'fill', label: 'Заливка', icon: 'format_color_fill', hint: 'Нажмите на часть футболки, которую программа пропустила' },
    { id: 'add', label: 'Кисть +', icon: 'brush', hint: 'Дорисовать футболку' },
    { id: 'erase', label: 'Ластик', icon: 'auto_fix_off', hint: 'Стереть лишнее (кожа, фон)' },
  ];
  tool: Tool = 'move';
  brandId: number | null = null;
  photo: HTMLImageElement | null = null;
  zoom = 1;
  offX = 0;
  offY = 0;
  tolerance = 50;
  brush = 30;
  showGuide = true;
  color = '#1c1c1c';
  busy = false;

  private frame = document.createElement('canvas');
  private maskData: Uint8ClampedArray<ArrayBufferLike> = new Uint8ClampedArray(STORE_W * STORE_H);
  private guide: HTMLImageElement | null = null;
  private dragging = false;
  private last: { x: number; y: number } | null = null;
  private timer: any;

  get colors(): string[] { return this.product?.hex?.length ? this.product.hex : ['#ffffff', '#1c1c1c', '#c62828', '#1f2a44']; }

  ngAfterViewInit(): void {
    this.frame.width = STORE_W; this.frame.height = STORE_H;
    for (const c of [this.viewRef.nativeElement, this.previewRef.nativeElement]) { c.width = STORE_W / 1.5; c.height = STORE_H / 1.5; }
    if (this.product?.type) { loadImage(this.product.type).then((img) => { this.guide = img; this.draw(); }).catch(() => {}); }
  }

  ngOnDestroy(): void { clearTimeout(this.timer); }

  brandName(id: number | null): string {
    return id == null ? 'Все бренды' : (this.brands.find((b) => b.id === id)?.name || 'Бренд');
  }

  onFile(e: Event): void {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) { return; }
    const url = URL.createObjectURL(file);
    loadImage(url).then((img) => {
      this.photo = img;
      // Фото по высоте кадра, по центру
      this.zoom = STORE_H / img.height;
      this.offX = (STORE_W - img.width * this.zoom) / 2;
      this.offY = 0;
      this.tool = 'move';
      this.layout();
    }).catch(() => Material.mat('Не удалось открыть фото'));
  }

  /** Перерисовать кадр после сдвига или масштаба и заново найти футболку */
  layout(): void {
    if (!this.photo) { return; }
    const ctx = this.frame.getContext('2d', { willReadFrequently: true } as any) as CanvasRenderingContext2D;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, STORE_W, STORE_H);
    ctx.drawImage(this.photo, this.offX, this.offY, this.photo.width * this.zoom, this.photo.height * this.zoom);
    this.detectSoon();
    this.draw();
  }

  detectSoon(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.detect(), 120);
  }

  /** Автоматически: заливка от груди и низа футболки */
  detect(): void {
    if (!this.photo) { return; }
    const img = this.frameData();
    this.maskData = autoMask(img, { tolerance: this.tolerance }, [
      { x: STORE_W * 0.5, y: STORE_H * 0.4 }, { x: STORE_W * 0.5, y: STORE_H * 0.6 },
    ]);
    this.draw();
    this.renderPreview();
  }

  private frameData(): ImageData {
    return (this.frame.getContext('2d', { willReadFrequently: true } as any) as CanvasRenderingContext2D)
      .getImageData(0, 0, STORE_W, STORE_H);
  }

  /** Левая картинка: фото + выделение бирюзовым + трафарет для выравнивания */
  draw(): void {
    const c = this.viewRef?.nativeElement;
    if (!c) { return; }
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(this.frame, 0, 0, c.width, c.height);
    const tint = maskToCanvas(this.maskData, STORE_W, STORE_H);
    const tctx = tint.getContext('2d');
    tctx.globalCompositeOperation = 'source-in';
    tctx.fillStyle = 'rgba(0, 191, 165, 0.45)';
    tctx.fillRect(0, 0, STORE_W, STORE_H);
    ctx.drawImage(tint, 0, 0, c.width, c.height);
    if (this.showGuide && this.guide) {
      ctx.globalAlpha = 0.35;
      ctx.drawImage(this.guide, 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
    }
  }

  /** Правая картинка: как в редакторе — цвет, пример принта и тени поверх */
  renderPreview(): void {
    const c = this.previewRef?.nativeElement;
    if (!c || !this.photo) { return; }
    const r = new MockupRenderer(this.frame, maskToCanvas(this.maskData, STORE_W, STORE_H));
    const ctx = c.getContext('2d');
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(r.render(this.color), 0, 0, c.width, c.height);
    // пример принта в зоне печати
    const k = c.width / FRAME_W;
    ctx.save();
    ctx.translate(FRAME_W * 0.5 * k, FRAME_H * 0.38 * k);
    ctx.fillStyle = '#ffb21e';
    ctx.beginPath(); ctx.arc(0, 0, 46 * k, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff3d7f';
    ctx.fillRect(-46 * k, 12 * k, 92 * k, 16 * k);
    ctx.fillStyle = '#5b3df5';
    ctx.font = `800 ${20 * k}px Manrope, Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('QuiqPic', 0, 72 * k);
    ctx.restore();
    ctx.globalCompositeOperation = 'multiply';
    ctx.drawImage(r.shade, 0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-over';
  }

  private toFrame(e: PointerEvent): { x: number; y: number } {
    const rect = this.viewRef.nativeElement.getBoundingClientRect();
    return { x: ((e.clientX - rect.left) / rect.width) * STORE_W, y: ((e.clientY - rect.top) / rect.height) * STORE_H };
  }

  down(e: PointerEvent): void {
    if (!this.photo) { return; }
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    const p = this.toFrame(e);
    this.dragging = true;
    this.last = p;
    if (this.tool === 'fill') {
      const part = floodSelect(this.frameData(), p.x, p.y, { tolerance: this.tolerance });
      const bin = new Uint8Array(STORE_W * STORE_H);
      for (let i = 0; i < bin.length; i++) { bin[i] = part[i] || this.maskData[i] > 127 ? 1 : 0; }
      this.maskData = cleanMask(bin, STORE_W, STORE_H, 1);
      this.dragging = false;
      this.draw();
      this.renderPreview();
    } else if (this.tool === 'add' || this.tool === 'erase') {
      this.paint(p);
    }
  }

  drag(e: PointerEvent): void {
    if (!this.dragging || !this.last) { return; }
    const p = this.toFrame(e);
    if (this.tool === 'move') {
      this.offX += p.x - this.last.x;
      this.offY += p.y - this.last.y;
      this.last = p;
      this.layout();
    } else if (this.tool === 'add' || this.tool === 'erase') {
      this.paint(p);
      this.last = p;
    }
  }

  up(): void {
    if (this.dragging && (this.tool === 'add' || this.tool === 'erase')) { this.renderPreview(); }
    this.dragging = false;
    this.last = null;
  }

  wheel(e: WheelEvent): void {
    if (!this.photo || this.tool !== 'move') { return; }
    e.preventDefault();
    const rect = this.viewRef.nativeElement.getBoundingClientRect();
    const fx = ((e.clientX - rect.left) / rect.width) * STORE_W;
    const fy = ((e.clientY - rect.top) / rect.height) * STORE_H;
    const k = e.deltaY < 0 ? 1.05 : 1 / 1.05;
    // масштаб вокруг курсора
    this.offX = fx - (fx - this.offX) * k;
    this.offY = fy - (fy - this.offY) * k;
    this.zoom = Math.max(0.05, Math.min(5, this.zoom * k));
    this.layout();
  }

  private paint(p: { x: number; y: number }): void {
    const r = this.brush * (STORE_W / 360) / 2;
    const v = this.tool === 'add' ? 255 : 0;
    const x0 = Math.max(0, Math.floor(p.x - r)), x1 = Math.min(STORE_W - 1, Math.ceil(p.x + r));
    const y0 = Math.max(0, Math.floor(p.y - r)), y1 = Math.min(STORE_H - 1, Math.ceil(p.y + r));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((x - p.x) ** 2 + (y - p.y) ** 2 <= r * r) { this.maskData[y * STORE_W + x] = v; }
      }
    }
    this.draw();
  }

  save(): void {
    if (!this.photo || !this.product) { return; }
    const covered = this.maskData.reduce((n, v) => n + (v > 127 ? 1 : 0), 0) / this.maskData.length;
    if (covered < 0.08) { Material.mat('Футболка почти не выделена — поправьте выделение'); return; }
    if (covered > 0.8) { Material.mat('Выделено почти всё фото — уменьшите чувствительность или сотрите фон'); return; }
    this.busy = true;
    const mask = maskToCanvas(this.maskData, STORE_W, STORE_H);
    this.frame.toBlob((photoBlob) => {
      mask.toBlob((maskBlob) => {
        const fd = new FormData();
        fd.append('photo', photoBlob!, 'photo.jpg');
        fd.append('mask', maskBlob!, 'mask.png');
        if (this.brandId != null) { fd.append('brandId', String(this.brandId)); }
        this.api.addMockup(this.product.id, fd).subscribe({
          next: (p) => {
            this.busy = false;
            this.product = p;
            this.photo = null;
            this.saved.emit(p);
            Material.mat('Фото на модели сохранено');
          },
          error: (err) => { this.busy = false; Material.mat(err.error?.message || 'Не удалось сохранить'); },
        });
      }, 'image/png');
    }, 'image/jpeg', 0.92);
  }

  remove(m: any): void {
    if (!confirm(`Удалить фото на модели (${this.brandName(m.brandId)})?`)) { return; }
    this.api.deleteMockup(m.id).subscribe(() => {
      this.product = { ...this.product, mockups: this.product.mockups.filter((x) => x.id !== m.id) };
      this.saved.emit(this.product);
    });
  }
}
