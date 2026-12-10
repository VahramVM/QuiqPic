import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, SIZES } from './admin.service';
import { MoneyPipe } from '../shop/money.pipe';
import { Material } from '../shared/classes/material.service';
import { MockupMakerComponent } from './mockup-maker.component';

interface ProductForm {
  id: number | null; name: string; price: number; sort: number; active: boolean;
  hex: string[]; sizes: Record<string, boolean>; type?: string; type1?: string;
  typeFile?: File; type1File?: File; newColor: string;
}

/** Изделия: трафарет футболки (PNG 360×460 с прозрачной областью ткани), цвета, размеры, цена */
@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [FormsModule, MoneyPipe, MockupMakerComponent],
  styleUrls: ['./admin.scss'],
  template: `
  <h4>Изделия <button class="btn-small teal right" (click)="edit()"><i class="material-icons left">add</i>Добавить</button></h4>

  @if (form) {
    <div class="panel">
      <b>{{ form.id ? 'Редактирование' : 'Новое изделие' }}</b>
      <div class="form-grid">
        <div class="input-field"><input id="pn" [(ngModel)]="form.name"><label for="pn" class="active">Название</label></div>
        <div class="input-field"><input id="pp" type="number" min="0" [(ngModel)]="form.price"><label for="pp" class="active">Цена изделия (без печати)</label></div>
        <div class="input-field"><input id="ps" type="number" [(ngModel)]="form.sort"><label for="ps" class="active">Порядок</label></div>
      </div>
      <div class="form-grid">
        <div>
          <p class="hint">Трафарет для холста: PNG 360×460, ткань — полупрозрачная (через неё виден выбранный цвет)</p>
          @if (form.type) { <img class="thumb" [src]="form.type" alt=""> }
          <input type="file" accept="image/png,image/webp" (change)="form.typeFile = file($event)">
        </div>
        <div>
          <p class="hint">Миниатюра для выбора (необязательно)</p>
          @if (form.type1) { <img class="thumb" [src]="form.type1" alt=""> }
          <input type="file" accept="image/*" (change)="form.type1File = file($event)">
        </div>
      </div>
      <p><b>Цвета</b> <span class="hint">(нажмите на цвет, чтобы удалить)</span></p>
      <div class="swatches">
        @for (c of form.hex; track c; let i = $index) {
          <span class="sw sw-edit" [style.background]="c" [title]="c" (click)="form.hex.splice(i, 1)"></span>
        }
        <input type="color" [(ngModel)]="form.newColor" style="width:40px;height:24px;padding:0;border:none">
        <button class="btn-flat btn-small" (click)="addColor()">+ цвет</button>
      </div>
      <p><b>Размеры в наличии</b></p>
      <p>
        @for (s of sizes; track s) {
          <label style="margin-right:14px"><input type="checkbox" class="filled-in" [(ngModel)]="form.sizes[s]"><span>{{ s }}</span></label>
        }
      </p>
      <p><label><input type="checkbox" class="filled-in" [(ngModel)]="form.active"><span>Показывать на сайте</span></label></p>
      <button class="btn teal" (click)="save()" [disabled]="busy">Сохранить</button>
      <button class="btn-flat" (click)="form = null">Отмена</button>
    </div>
  }

  @if (mockupFor) {
    <app-mockup-maker [product]="mockupFor" [brands]="brands" (saved)="onMockup($event)" (closed)="mockupFor = null"></app-mockup-maker>
  }

  <div class="panel">
    <table class="striped">
      <thead><tr><th></th><th>Название</th><th>Цена</th><th>Цвета</th><th>Размеры</th><th></th></tr></thead>
      <tbody>
        @for (p of list; track p.id) {
          <tr [class.muted]="!p.active">
            <td><img class="thumb" [src]="p.type1 || p.type" alt=""></td>
            <td>{{ p.name }} @if (!p.active) { <small>(скрыто)</small> }</td>
            <td>{{ p.price | money }}</td>
            <td><div class="swatches">@for (c of p.hex; track c) { <span class="sw" [style.background]="c"></span> }</div></td>
            <td>{{ sizeList(p.size) }}</td>
            <td class="row-actions">
              <button class="btn-small purple" (click)="openMockup(p)" title="Фото на модели (реалистичная футболка)">
                <i class="material-icons">accessibility_new</i>@if (p.mockups?.length) { <small>{{ p.mockups.length }}</small> }
              </button>
              <button class="btn-small teal" (click)="edit(p)"><i class="material-icons">edit</i></button>
              <button class="btn-small red" (click)="remove(p)"><i class="material-icons">delete</i></button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>`,
})
export class AdminProductsComponent implements OnInit {
  private api = inject(AdminService);
  list: any[] = [];
  form: ProductForm | null = null;
  sizes = SIZES;
  busy = false;
  brands: any[] = [];
  mockupFor: any = null;

  ngOnInit() { this.load(); this.api.brands().subscribe((b) => this.brands = b); }

  openMockup(p: any) { this.mockupFor = p; this.form = null; window.scrollTo({ top: 0, behavior: 'smooth' }); }
  onMockup(p: any) { this.mockupFor = p; this.load(); }
  load() { this.api.products().subscribe((l) => this.list = l); }
  file(e: Event): File | undefined { return (e.target as HTMLInputElement).files?.[0]; }
  sizeList(m: Record<string, boolean>) { return Object.entries(m || {}).filter(([, off]) => !off).map(([s]) => s).join(', '); }

  edit(p?: any) {
    this.form = {
      id: p?.id ?? null, name: p?.name ?? '', price: p?.price ?? 0, sort: p?.sort ?? this.list.length, active: p?.active ?? true,
      hex: [...(p?.hex ?? ['#ffffff', '#1c1c1c'])], type: p?.type, type1: p?.type1, newColor: '#ff0000',
      sizes: Object.fromEntries(SIZES.map((s) => [s, p ? (s in p.size && !p.size[s]) : true])),
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  addColor() {
    const c = this.form!.newColor.toLowerCase();
    if (!this.form!.hex.includes(c)) { this.form!.hex.push(c); }
  }

  save() {
    const f = this.form!;
    const fd = new FormData();
    fd.append('name', f.name);
    fd.append('price', String(f.price));
    fd.append('sort', String(f.sort));
    fd.append('active', String(f.active));
    fd.append('hex', JSON.stringify(f.hex));
    fd.append('size', JSON.stringify(Object.fromEntries(SIZES.filter((s) => f.sizes[s]).map((s) => [s, false]))));
    if (f.typeFile) { fd.append('type', f.typeFile); }
    if (f.type1File) { fd.append('type1', f.type1File); }
    this.busy = true;
    this.api.saveProduct(f.id, fd).subscribe({
      next: () => { this.busy = false; this.form = null; this.load(); Material.mat('Сохранено'); },
      error: (e) => { this.busy = false; Material.mat(e.error?.message || 'Ошибка сохранения'); },
    });
  }

  remove(p: any) {
    if (!confirm(`Удалить «${p.name}»?`)) { return; }
    this.api.deleteProduct(p.id).subscribe(() => this.load());
  }
}
