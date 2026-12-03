import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService, SIZES } from './admin.service';
import { MoneyPipe } from '../shop/money.pipe';
import { Material } from '../shared/classes/material.service';

/** Бренды футболок: логотип, ссылка, доступные цвета и размеры, доплата */
@Component({
  selector: 'app-admin-brands',
  standalone: true,
  imports: [FormsModule, MoneyPipe],
  styleUrls: ['./admin.scss'],
  template: `
  <h4>Бренды <button class="btn-small teal right" (click)="edit()"><i class="material-icons left">add</i>Добавить</button></h4>

  @if (form) {
    <div class="panel">
      <b>{{ form.id ? 'Редактирование' : 'Новый бренд' }}</b>
      <div class="form-grid">
        <div class="input-field"><input id="bn" [(ngModel)]="form.name"><label for="bn" class="active">Название</label></div>
        <div class="input-field"><input id="bl" [(ngModel)]="form.linkeBrand" placeholder="https://..."><label for="bl" class="active">Ссылка на сайт бренда</label></div>
        <div class="input-field"><input id="bp" type="number" min="0" [(ngModel)]="form.priceExtra"><label for="bp" class="active">Доплата за бренд</label></div>
        <div class="input-field"><input id="bs" type="number" [(ngModel)]="form.sort"><label for="bs" class="active">Порядок</label></div>
      </div>
      <p class="hint">Логотип</p>
      @if (form.src) { <img class="thumb-sq" [src]="form.src" alt=""> }
      <input type="file" accept="image/*" (change)="form.file = file($event)">
      <p><b>Цвета бренда</b> <span class="hint">(нажмите на цвет, чтобы удалить)</span></p>
      <div class="swatches">
        @for (c of form.productColor; track c; let i = $index) {
          <span class="sw sw-edit" [style.background]="c" [title]="c" (click)="form.productColor.splice(i, 1)"></span>
        }
        <input type="color" [(ngModel)]="form.newColor" style="width:40px;height:24px;padding:0;border:none">
        <button class="btn-flat btn-small" (click)="addColor()">+ цвет</button>
      </div>
      <p class="hint">Цвет показывается покупателю, только если он есть и у бренда, и у выбранного изделия.</p>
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

  <div class="panel">
    <table class="striped">
      <thead><tr><th></th><th>Бренд</th><th>Доплата</th><th>Цвета</th><th>Размеры</th><th></th></tr></thead>
      <tbody>
        @for (b of list; track b.id) {
          <tr>
            <td>@if (b.src) { <img class="thumb-sq" [src]="b.src" alt=""> }</td>
            <td>{{ b.name }} @if (!b.active) { <small class="muted">(скрыт)</small> }</td>
            <td>{{ b.priceExtra | money }}</td>
            <td><div class="swatches">@for (c of b.productColor; track c) { <span class="sw" [style.background]="c"></span> }</div></td>
            <td>{{ sizeList(b.size) }}</td>
            <td class="row-actions">
              <button class="btn-small teal" (click)="edit(b)"><i class="material-icons">edit</i></button>
              <button class="btn-small red" (click)="remove(b)"><i class="material-icons">delete</i></button>
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>`,
})
export class AdminBrandsComponent implements OnInit {
  private api = inject(AdminService);
  list: any[] = [];
  form: any = null;
  sizes = SIZES;
  busy = false;

  ngOnInit() { this.load(); }
  load() { this.api.brands().subscribe((l) => this.list = l); }
  file(e: Event): File | undefined { return (e.target as HTMLInputElement).files?.[0]; }
  sizeList(m: Record<string, boolean>) { return Object.entries(m || {}).filter(([, off]) => !off).map(([s]) => s).join(', '); }

  edit(b?: any) {
    this.form = {
      id: b?.id ?? null, name: b?.name ?? '', linkeBrand: b?.linkeBrand ?? '', priceExtra: b?.priceExtra ?? 0,
      sort: b?.sort ?? this.list.length, active: b?.active ?? true, src: b?.src, file: undefined,
      productColor: [...(b?.productColor ?? ['#ffffff', '#1c1c1c'])], newColor: '#ff0000',
      sizes: Object.fromEntries(SIZES.map((s) => [s, b ? (s in b.size && !b.size[s]) : true])),
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  addColor() {
    const c = this.form.newColor.toLowerCase();
    if (!this.form.productColor.includes(c)) { this.form.productColor.push(c); }
  }

  save() {
    const f = this.form;
    const fd = new FormData();
    fd.append('name', f.name);
    fd.append('linkeBrand', f.linkeBrand);
    fd.append('priceExtra', String(f.priceExtra));
    fd.append('sort', String(f.sort));
    fd.append('active', String(f.active));
    fd.append('productColor', JSON.stringify(f.productColor));
    fd.append('size', JSON.stringify(Object.fromEntries(SIZES.filter((s) => f.sizes[s]).map((s) => [s, false]))));
    if (f.file) { fd.append('src', f.file); }
    this.busy = true;
    this.api.saveBrand(f.id, fd).subscribe({
      next: () => { this.busy = false; this.form = null; this.load(); Material.mat('Сохранено'); },
      error: (e) => { this.busy = false; Material.mat(e.error?.message || 'Ошибка сохранения'); },
    });
  }

  remove(b: any) {
    if (!confirm(`Удалить бренд «${b.name}»?`)) { return; }
    this.api.deleteBrand(b.id).subscribe(() => this.load());
  }
}
