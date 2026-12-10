import { Component, ElementRef, EventEmitter, HostListener, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';

export interface CarouselImage { imageSrc: string; name?: string; }

/**
 * 3D-карусель принтов («coverflow»): выбранный принт крупно по центру,
 * соседи повёрнуты в глубину. Листается свайпом, мышью, колесом, стрелками и клавишами.
 * Нажатие на центральный принт (или кнопку) — добавить на футболку.
 */
@Component({
  selector: 'app-print-carousel',
  standalone: true,
  template: `
  <div class="pc" tabindex="0" role="listbox" aria-roledescription="карусель" aria-label="Принты"
       [attr.aria-activedescendant]="'pc-' + index"
       (keydown)="onKey($event)">
    <div #stage class="pc-stage" [class.pc-dragging]="dragging"
         (pointerdown)="down($event)" (pointermove)="move($event)" (pointerup)="up($event)" (pointercancel)="up($event)"
         (wheel)="wheel($event)">
      @for (img of images; track img.imageSrc; let i = $index) {
        @if (visible(i)) {
          <div class="pc-item" [id]="'pc-' + i" role="option" [attr.aria-selected]="i === index"
               [class.pc-center]="i === index" [style.transform]="transform(i)" [style.opacity]="opacity(i)"
               [style.z-index]="100 - abs(i)" [style.filter]="filter(i)"
               [attr.aria-label]="(img.name || 'Принт') + ' ' + (i + 1)">
            <img [src]="img.imageSrc" alt="" draggable="false" loading="lazy">
          </div>
        }
      }
      @if (!images.length) { <p class="pc-empty">Ничего не найдено</p> }
    </div>

    @if (images.length) {
      <div class="pc-bar">
        <button type="button" class="pc-arrow" aria-label="Предыдущий принт" [disabled]="index === 0" (click)="go(index - 1)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>
        </button>
        <button type="button" class="pc-add" (click)="pick.emit(images[index].imageSrc)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
          На футболку
        </button>
        <button type="button" class="pc-arrow" aria-label="Следующий принт" [disabled]="index === images.length - 1" (click)="go(index + 1)">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>
        </button>
      </div>
      <div class="pc-progress" aria-hidden="true"><span [style.width.%]="((index + 1) / images.length) * 100"></span></div>
      <div class="pc-count" aria-live="polite">{{ index + 1 }} из {{ images.length }}</div>
    }
  </div>`,
  styles: [`
    :host { display: block; }
    .pc { outline: none; border-radius: 18px; }
    .pc:focus-visible { box-shadow: 0 0 0 2px var(--qp-accent, #5B3DF5); }
    .pc-stage {
      position: relative; height: 230px; perspective: 900px; perspective-origin: 50% 40%;
      overflow: hidden; touch-action: pan-y; cursor: grab; user-select: none;
      border-radius: 18px;
      background: radial-gradient(120% 90% at 50% 10%, #EEEBFF 0%, #F5F6F8 60%, #F5F6F8 100%);
    }
    .pc-stage.pc-dragging { cursor: grabbing; }
    .pc-stage.pc-dragging .pc-item { transition: none; }
    .pc-item {
      position: absolute; left: 50%; top: 22px; width: 150px; height: 150px; margin-left: -75px;
      border-radius: 18px; background: #fff; border: 1px solid #E4E6EB;
      display: flex; align-items: center; justify-content: center; padding: 14px;
      transform-style: preserve-3d; will-change: transform, opacity;
      transition: transform .55s cubic-bezier(.2, .8, .2, 1), opacity .45s ease, filter .45s ease, box-shadow .3s ease;
      box-shadow: 0 10px 24px rgba(21, 22, 26, .10);
      -webkit-box-reflect: below 6px linear-gradient(transparent 62%, rgba(255, 255, 255, .28));
    }
    .pc-item img { max-width: 100%; max-height: 100%; object-fit: contain; pointer-events: none; }
    .pc-center {
      border: 2px solid var(--qp-accent, #5B3DF5);
      box-shadow: 0 0 0 4px var(--qp-accent-soft, #EEEBFF), 0 18px 36px rgba(91, 61, 245, .28);
      cursor: pointer;
    }
    .pc-center::after {
      content: ''; position: absolute; inset: -2px; border-radius: 18px; pointer-events: none;
      background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.55) 45%, transparent 60%);
      background-size: 250% 100%; animation: pc-shine 2.8s ease-in-out infinite;
    }
    @keyframes pc-shine { 0% { background-position: 120% 0; } 60%, 100% { background-position: -120% 0; } }
    .pc-empty { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; margin: 0; color: #5E6370; }
    .pc-bar { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 12px; }
    .pc-arrow {
      width: 44px; height: 44px; border-radius: 12px; border: 1px solid #E4E6EB; background: #fff; color: #15161A;
      display: flex; align-items: center; justify-content: center; cursor: pointer; padding: 0;
    }
    .pc-arrow:hover:not(:disabled) { border-color: var(--qp-accent, #5B3DF5); color: var(--qp-accent-ink, #4B2FE0); }
    .pc-arrow:focus { background: #fff; }
    .pc-arrow:disabled { opacity: .35; cursor: default; }
    .pc-add {
      flex: 1; max-width: 200px; height: 44px; border: none; border-radius: 12px; cursor: pointer;
      background: var(--qp-accent, #5B3DF5); color: #fff; font: 700 14px/1 var(--qp-font, sans-serif);
      display: flex; align-items: center; justify-content: center; gap: 6px;
      box-shadow: 0 8px 18px rgba(91, 61, 245, .25);
    }
    .pc-add:hover, .pc-add:focus { background: var(--qp-accent-ink, #4B2FE0); }
    .pc-progress { height: 4px; border-radius: 2px; background: #ECEDEF; margin: 12px 4px 0; overflow: hidden; }
    .pc-progress span { display: block; height: 100%; background: var(--qp-accent, #5B3DF5); border-radius: 2px; transition: width .4s ease; }
    .pc-count { text-align: center; font-size: 12px; font-weight: 600; color: #5E6370; margin-top: 6px; }
    @media (prefers-reduced-motion: reduce) {
      .pc-item, .pc-progress span { transition: opacity .2s ease; }
      .pc-center::after { animation: none; }
    }
  `],
})
export class PrintCarouselComponent implements OnChanges {
  @Input() images: CarouselImage[] = [];
  @Output() pick = new EventEmitter<string>();
  @ViewChild('stage') stageRef!: ElementRef<HTMLDivElement>;

  index = 0;
  dragging = false;
  /** Сдвиг при перетаскивании, в «карточках» (дробное число) */
  private drag = 0;
  private startX = 0;
  private startT = 0;
  private moved = false;
  private wheelLock = 0;
  private spacing = 92;

  ngOnChanges(ch: SimpleChanges): void {
    if (ch['images']) { this.index = 0; this.drag = 0; }
  }

  @HostListener('window:resize')
  onResize(): void {
    const w = this.stageRef?.nativeElement.clientWidth || 300;
    this.spacing = Math.max(70, Math.min(130, w / 3.6));
  }

  abs(i: number): number { return Math.abs(i - this.index + this.drag); }
  visible(i: number): boolean { return Math.abs(i - this.index) <= 4; }

  transform(i: number): string {
    if (!this.stageRef) { this.onResize(); }
    const d = i - this.index + this.drag;           // смещение от центра
    const a = Math.abs(d);
    const side = Math.sign(d);
    const x = side * (Math.min(a, 1) * this.spacing + Math.max(0, a - 1) * this.spacing * 0.55);
    const rot = -side * Math.min(a, 1) * 48;
    const z = -Math.min(a, 3) * 110;
    const s = a < 1 ? 1 - a * 0.12 : 0.88 - Math.min(a - 1, 2) * 0.05;
    return `translateX(${x}px) translateZ(${z}px) rotateY(${rot}deg) scale(${s})`;
  }

  opacity(i: number): number { const a = this.abs(i); return a > 3.5 ? 0 : 1 - Math.max(0, a - 1) * 0.3; }
  filter(i: number): string { const a = this.abs(i); return a < 0.5 ? 'none' : `blur(${Math.min(2, (a - 0.5) * 0.8)}px) saturate(${1 - Math.min(0.4, a * 0.15)})`; }

  go(i: number): void { this.index = Math.max(0, Math.min(this.images.length - 1, i)); }

  onKey(e: KeyboardEvent): void {
    if (e.key === 'ArrowRight') { this.go(this.index + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { this.go(this.index - 1); e.preventDefault(); }
    else if (e.key === 'Enter' || e.key === ' ') { if (this.images[this.index]) { this.pick.emit(this.images[this.index].imageSrc); } e.preventDefault(); }
  }

  down(e: PointerEvent): void {
    if (!this.images.length) { return; }
    this.onResize();
    this.dragging = true; this.moved = false;
    this.startX = e.clientX; this.startT = performance.now(); this.drag = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }

  move(e: PointerEvent): void {
    if (!this.dragging) { return; }
    const dx = e.clientX - this.startX;
    if (Math.abs(dx) > 4) { this.moved = true; }
    let d = -dx / this.spacing;
    // у краёв — сопротивление
    const target = this.index + d;
    if (target < 0) { d = -this.index + target * 0.3; }
    if (target > this.images.length - 1) { d = (this.images.length - 1 - this.index) + (target - (this.images.length - 1)) * 0.3; }
    this.drag = -d;
  }

  up(e: PointerEvent): void {
    if (!this.dragging) { return; }
    this.dragging = false;
    if (!this.moved) {
      // клик: по центру — добавить, по соседу — перейти к нему
      this.drag = 0;
      const el = (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement)?.closest('.pc-item') as HTMLElement | null;
      const i = el ? Number(el.id.replace('pc-', '')) : -1;
      if (i === this.index) { this.pick.emit(this.images[i].imageSrc); } else if (i >= 0) { this.go(i); }
      return;
    }
    // инерция: быстрый взмах пролистывает дальше
    const dt = Math.max(1, performance.now() - this.startT);
    const velocity = (e.clientX - this.startX) / dt;           // px/ms
    const fling = Math.abs(velocity) > 0.6 ? -Math.sign(velocity) * Math.min(4, Math.round(Math.abs(velocity) * 2)) : 0;
    const next = Math.round(this.index - this.drag) + fling;
    this.drag = 0;
    this.go(next);
  }

  wheel(e: WheelEvent): void {
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 4) { return; }
    e.preventDefault();
    const now = performance.now();
    if (now - this.wheelLock < 140) { return; }
    this.wheelLock = now;
    this.go(this.index + Math.sign(delta));
  }
}
