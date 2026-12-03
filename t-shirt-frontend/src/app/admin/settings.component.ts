import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from './admin.service';
import { Material } from '../shared/classes/material.service';

/** Цены печати по форматам, доставка, шрифты для текста */
@Component({
  selector: 'app-admin-settings',
  standalone: true,
  imports: [FormsModule],
  styleUrls: ['./admin.scss'],
  template: `
  <h4>Цены и шрифты</h4>
  @if (s) {
    <div class="panel">
      <b>Магазин и доставка</b>
      <div class="form-grid">
        <div class="input-field"><input id="sn" [(ngModel)]="s.shopName"><label for="sn" class="active">Название магазина</label></div>
        <div class="input-field"><input id="sp" type="number" min="0" [(ngModel)]="s.shippingPrice"><label for="sp" class="active">Стоимость доставки</label></div>
        <div class="input-field"><input id="sf" type="number" min="0" [(ngModel)]="s.freeShippingFrom"><label for="sf" class="active">Бесплатная доставка от (0 — никогда)</label></div>
      </div>
      <b>Цена печати по формату</b>
      <div class="form-grid">
        @for (f of s.formats; track f.format) {
          <div class="input-field"><input [id]="'f' + f.format" type="number" min="0" [(ngModel)]="f.price"><label [for]="'f' + f.format" class="active">{{ f.format }}</label></div>
        }
      </div>
      <p class="hint">Цена заказа = цена изделия + цена формата печати + доплата за бренд, плюс доставка.</p>
      <button class="btn teal" (click)="save()">Сохранить</button>
    </div>
  }
  <div class="panel">
    <b>Шрифты для надписей</b>
    <table>
      <tbody>
        @for (f of fonts; track f.id) {
          <tr><td [style.font-family]="f.value" style="font-size:1.2rem">{{ f.name }}</td><td class="muted">{{ f.value }}</td>
            <td><button class="btn-small red" (click)="removeFont(f)"><i class="material-icons">delete</i></button></td></tr>
        }
      </tbody>
    </table>
    <div class="form-grid">
      <div class="input-field"><input id="fn" [(ngModel)]="fontName"><label for="fn" class="active">Название</label></div>
      <div class="input-field"><input id="fv" [(ngModel)]="fontValue" placeholder="например: Georgia"><label for="fv" class="active">CSS font-family</label></div>
    </div>
    <button class="btn teal" (click)="addFont()" [disabled]="!fontName || !fontValue">Добавить шрифт</button>
  </div>`,
})
export class AdminSettingsComponent implements OnInit {
  private api = inject(AdminService);
  s: any;
  fonts: any[] = [];
  fontName = '';
  fontValue = '';

  ngOnInit() {
    this.api.settings().subscribe((s) => this.s = s);
    this.loadFonts();
  }
  loadFonts() { this.api.fonts().subscribe((f) => this.fonts = f); }
  save() {
    this.api.saveSettings(this.s).subscribe({
      next: () => Material.mat('Настройки сохранены'),
      error: (e) => Material.mat(e.error?.message || 'Ошибка'),
    });
  }
  addFont() {
    this.api.addFont(this.fontName, this.fontValue).subscribe(() => { this.fontName = this.fontValue = ''; this.loadFonts(); });
  }
  removeFont(f: any) { this.api.deleteFont(f.id).subscribe(() => this.loadFonts()); }
}
