import { AfterViewInit, ChangeDetectorRef, Component, Input, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';

declare const fabric: any;

/** Настройки фильтров, которые хранятся прямо на картинке (obj.qpFilters) */
interface FilterState {
  preset: string;
  brightness: number;
  contrast: number;
  saturation: number;
  vibrance: number;
  hue: number;
  blur: number;
  sharpen: number;
  noise: number;
  pixelate: number;
  removeColor: number;
  removeColorValue: string;
}

const DEFAULT_STATE: FilterState = {
  preset: 'none',
  brightness: 0,
  contrast: 0,
  saturation: 0,
  vibrance: 0,
  hue: 0,
  blur: 0,
  sharpen: 0,
  noise: 0,
  pixelate: 0,
  removeColor: 0,
  removeColorValue: '#ffffff',
};

interface Preset { id: string; name: string; make: () => any[]; }

const f = () => fabric.Image.filters;

/** Готовые эффекты: встроенные фильтры fabric.js и их сочетания */
const PRESETS: Preset[] = [
  { id: 'none', name: 'Оригинал', make: () => [] },
  { id: 'grayscale', name: 'Ч/Б', make: () => [new (f().Grayscale)()] },
  { id: 'blackwhite', name: 'Графика', make: () => [new (f().BlackWhite)()] },
  { id: 'sepia', name: 'Сепия', make: () => [new (f().Sepia)()] },
  { id: 'vintage', name: 'Винтаж', make: () => [new (f().Vintage)()] },
  { id: 'kodachrome', name: 'Кодахром', make: () => [new (f().Kodachrome)()] },
  { id: 'technicolor', name: 'Техниколор', make: () => [new (f().Technicolor)()] },
  { id: 'polaroid', name: 'Полароид', make: () => [new (f().Polaroid)()] },
  { id: 'brownie', name: 'Брауни', make: () => [new (f().Brownie)()] },
  { id: 'invert', name: 'Негатив', make: () => [new (f().Invert)()] },
  {
    id: 'pop', name: 'Поп-арт',
    make: () => [new (f().Saturation)({ saturation: 0.9 }), new (f().Contrast)({ contrast: 0.35 })],
  },
  {
    id: 'neon', name: 'Неон',
    make: () => [new (f().HueRotation)({ rotation: 0.6 }), new (f().Saturation)({ saturation: 0.7 }), new (f().Contrast)({ contrast: 0.2 })],
  },
  {
    id: 'cold', name: 'Холодный',
    make: () => [new (f().BlendColor)({ color: '#3b82f6', mode: 'tint', alpha: 0.25 })],
  },
  {
    id: 'warm', name: 'Тёплый',
    make: () => [new (f().BlendColor)({ color: '#f59e0b', mode: 'tint', alpha: 0.25 })],
  },
  {
    id: 'sunset', name: 'Закат',
    make: () => [new (f().BlendColor)({ color: '#ff3d7f', mode: 'multiply', alpha: 1 }), new (f().Brightness)({ brightness: 0.1 })],
  },
  {
    id: 'emboss', name: 'Тиснение',
    make: () => [new (f().Convolute)({ matrix: [1, 1, 1, 1, 0.7, -1, -1, -1, -1] })],
  },
  {
    id: 'sketch', name: 'Эскиз',
    make: () => [
      new (f().Grayscale)(),
      new (f().Convolute)({ matrix: [-1, -1, -1, -1, 8, -1, -1, -1, -1] }),
      new (f().Invert)(),
    ],
  },
  { id: 'pixel', name: 'Пиксель-арт', make: () => [new (f().Pixelate)({ blocksize: 8 })] },
];

interface Adjust { key: keyof FilterState; label: string; min: number; max: number; step: number; }

const ADJUSTS: Adjust[] = [
  { key: 'brightness', label: 'Яркость', min: -1, max: 1, step: 0.01 },
  { key: 'contrast', label: 'Контраст', min: -1, max: 1, step: 0.01 },
  { key: 'saturation', label: 'Насыщенность', min: -1, max: 1, step: 0.01 },
  { key: 'vibrance', label: 'Сочность', min: -1, max: 1, step: 0.01 },
  { key: 'hue', label: 'Оттенок', min: -1, max: 1, step: 0.01 },
  { key: 'blur', label: 'Размытие', min: 0, max: 1, step: 0.01 },
  { key: 'sharpen', label: 'Резкость', min: 0, max: 1, step: 0.01 },
  { key: 'noise', label: 'Зерно', min: 0, max: 400, step: 1 },
  { key: 'pixelate', label: 'Пиксели', min: 0, max: 20, step: 1 },
];

@Component({
  selector: 'app-photo-filters',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="qp-filters">
      @if (!target) {
        <p class="qp-hint">Выберите картинку на футболке, чтобы применить фильтры</p>
      } @else {
        <div class="qp-presets">
          @for (p of presets; track p.id) {
            <button type="button" class="qp-preset" [class.active]="state.preset === p.id" (click)="setPreset(p.id)" [title]="p.name">
              @if (previews[p.id]) {
                <img [src]="previews[p.id]" [alt]="p.name">
              } @else {
                <span class="qp-ph"></span>
              }
              <span class="qp-name">{{ p.name }}</span>
            </button>
          }
        </div>

        <div class="qp-sliders">
          @for (a of adjusts; track a.key) {
            <label class="qp-row">
              <span class="qp-label">{{ a.label }}</span>
              <input type="range" [min]="a.min" [max]="a.max" [step]="a.step"
                     [ngModel]="state[a.key]" (ngModelChange)="setValue(a.key, $event)">
              <span class="qp-val">{{ format(state[a.key]) }}</span>
            </label>
          }
          <label class="qp-row">
            <span class="qp-label">Убрать фон</span>
            <input type="range" min="0" max="1" step="0.01"
                   [ngModel]="state.removeColor" (ngModelChange)="setValue('removeColor', $event)">
            <input type="color" class="qp-color" title="Какой цвет убрать"
                   [ngModel]="state.removeColorValue" (ngModelChange)="setValue('removeColorValue', $event)">
          </label>
        </div>

        <div class="qp-actions">
          <button type="button" class="btn-small waves-effect teal" (click)="random()">Случайный эффект</button>
          <button type="button" class="btn-small waves-effect grey" (click)="reset()">Сбросить</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .qp-filters { padding: 8px 6px; }
    /* В редакторе есть глобальное правило для span (font-size: 100px) — здесь задаём размеры явно */
    .qp-filters span { font-size: 13px; position: static; top: 0; }
    .qp-filters .qp-name { font-size: 11px; }
    .qp-hint { color: #607d8b; text-align: center; margin: 16px 0; }
    .qp-presets { display: grid; grid-template-columns: repeat(auto-fill, minmax(64px, 1fr)); gap: 6px; max-height: 220px; overflow-y: auto; padding: 2px; }
    .qp-preset { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 3px; border: 2px solid transparent;
      border-radius: 6px; background: #fff; cursor: pointer; }
    .qp-preset:hover { border-color: #b2dfdb; }
    .qp-preset.active { border-color: #26a69a; box-shadow: 0 0 0 1px #26a69a; }
    .qp-preset img, .qp-ph { width: 56px; height: 56px; object-fit: contain; border-radius: 4px;
      background: repeating-conic-gradient(#eee 0 25%, #fff 0 50%) 0 0 / 12px 12px; display: block; }
    .qp-name { font-size: 11px; line-height: 1.2; color: #37474f; white-space: nowrap; }
    .qp-sliders { margin-top: 10px; }
    .qp-row { display: flex; align-items: center; gap: 8px; margin: 0; color: #37474f; font-size: 13px; }
    .qp-label { width: 96px; flex: none; }
    .qp-row input[type=range] { flex: 1; margin: 6px 0; border: none; }
    .qp-val { width: 36px; text-align: right; flex: none; }
    .qp-color { width: 36px; height: 24px; padding: 0; border: none; background: none; flex: none; cursor: pointer; }
    .qp-actions { display: flex; gap: 8px; justify-content: center; margin-top: 8px; }
  `],
})
export class PhotoFiltersComponent implements AfterViewInit, OnDestroy {
  /** Компонент редактора (EditorPicComponent), у которого есть fabric-холст в свойстве canvas */
  @Input() editor: any;

  presets = PRESETS;
  adjusts = ADJUSTS;
  target: any = null;
  state: FilterState = { ...DEFAULT_STATE };
  previews: Record<string, string> = {};

  private fabricCanvas: any;
  private previewFor: any = null;
  private attachTimer: any;
  private readonly onCanvasChange = () => this.refreshTarget();

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    // Холст создаётся в ngAfterViewInit редактора — ждём, пока он появится
    this.attachTimer = setInterval(() => {
      const c = this.editor?.canvas;
      if (c && typeof c.on === 'function') {
        clearInterval(this.attachTimer);
        this.fabricCanvas = c;
        for (const ev of ['selection:created', 'selection:updated', 'selection:cleared', 'object:added', 'object:removed']) {
          c.on(ev, this.onCanvasChange);
        }
        this.refreshTarget();
      }
    }, 200);
  }

  ngOnDestroy(): void {
    clearInterval(this.attachTimer);
    if (this.fabricCanvas) {
      for (const ev of ['selection:created', 'selection:updated', 'selection:cleared', 'object:added', 'object:removed']) {
        this.fabricCanvas.off(ev, this.onCanvasChange);
      }
    }
  }

  /** Фильтры применяются к выделенной картинке, а если ничего не выделено — к верхней картинке на холсте */
  private refreshTarget(): void {
    const c = this.fabricCanvas;
    if (!c) { return; }
    const active = c.getActiveObject();
    let target = active && active.type === 'image' ? active : null;
    if (!target) {
      const images = c.getObjects().filter((o) => o.type === 'image');
      target = images.length ? images[images.length - 1] : null;
    }
    this.target = target;
    this.state = { ...DEFAULT_STATE, ...(target?.qpFilters || {}) };
    if (target && target !== this.previewFor) {
      this.previewFor = target;
      this.previews = {};
      setTimeout(() => this.buildPreviews(target), 0);
    }
    this.cdr.detectChanges();
  }

  setPreset(id: string): void {
    this.state.preset = id;
    this.apply();
  }

  setValue(key: keyof FilterState, value: any): void {
    (this.state as any)[key] = key === 'removeColorValue' ? value : Number(value);
    this.apply();
  }

  reset(): void {
    this.state = { ...DEFAULT_STATE };
    this.apply();
  }

  random(): void {
    const pick = PRESETS[1 + Math.floor(Math.random() * (PRESETS.length - 1))];
    const r = (min: number, max: number) => Math.round((min + Math.random() * (max - min)) * 100) / 100;
    this.state = {
      ...DEFAULT_STATE,
      preset: pick.id,
      brightness: r(-0.1, 0.15),
      contrast: r(0, 0.3),
      saturation: r(-0.2, 0.5),
      hue: Math.random() < 0.3 ? r(-0.5, 0.5) : 0,
    };
    this.apply();
  }

  format(v: any): string {
    const n = Number(v);
    return Number.isInteger(n) ? String(n) : n.toFixed(2);
  }

  /** Собирает список фильтров fabric.js из настроек */
  private buildFilters(s: FilterState): any[] {
    const F = f();
    const list: any[] = [];
    if (s.removeColor > 0) {
      list.push(new F.RemoveColor({ color: s.removeColorValue, distance: s.removeColor }));
    }
    const preset = PRESETS.find((p) => p.id === s.preset);
    if (preset) { list.push(...preset.make()); }
    if (s.brightness) { list.push(new F.Brightness({ brightness: s.brightness })); }
    if (s.contrast) { list.push(new F.Contrast({ contrast: s.contrast })); }
    if (s.saturation) { list.push(new F.Saturation({ saturation: s.saturation })); }
    if (s.vibrance) { list.push(new F.Vibrance({ vibrance: s.vibrance })); }
    if (s.hue) { list.push(new F.HueRotation({ rotation: s.hue })); }
    if (s.blur) { list.push(new F.Blur({ blur: s.blur })); }
    if (s.sharpen) {
      const k = s.sharpen * 2;
      list.push(new F.Convolute({ matrix: [0, -k, 0, -k, 1 + 4 * k, -k, 0, -k, 0] }));
    }
    if (s.noise) { list.push(new F.Noise({ noise: s.noise })); }
    if (s.pixelate >= 2) { list.push(new F.Pixelate({ blocksize: s.pixelate })); }
    return list;
  }

  private apply(): void {
    const obj = this.target;
    if (!obj) { return; }
    obj.qpFilters = { ...this.state };
    obj.filters = this.buildFilters(this.state);
    obj.applyFilters();
    obj.dirty = true;
    this.fabricCanvas.requestRenderAll();
    this.cdr.detectChanges();
  }

  /** Маленькие превью каждого эффекта на самой выбранной картинке */
  private buildPreviews(target: any): void {
    const src = target.getOriginalElement?.() || target.getElement?.();
    if (!src) { return; }
    const w = src.naturalWidth || src.width;
    const h = src.naturalHeight || src.height;
    if (!w || !h) { return; }
    const size = 96;
    const k = Math.min(1, size / Math.max(w, h));
    const small = document.createElement('canvas');
    small.width = Math.max(1, Math.round(w * k));
    small.height = Math.max(1, Math.round(h * k));
    try {
      small.getContext('2d').drawImage(src, 0, 0, small.width, small.height);
    } catch {
      return;
    }
    const previews: Record<string, string> = {};
    for (const p of PRESETS) {
      try {
        const img = new fabric.Image(small);
        img.filters = p.make();
        img.applyFilters();
        const el = img.getElement();
        previews[p.id] = el.toDataURL ? el.toDataURL('image/png') : small.toDataURL('image/png');
      } catch {
        // превью не обязательно — без него кнопка всё равно работает
      }
    }
    if (this.previewFor === target) {
      this.previews = previews;
      this.cdr.detectChanges();
    }
  }
}
