import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from './admin.service';
import { MoneyPipe } from '../shop/money.pipe';
import { Order, ORDER_STATUS, PAYMENT_STATUS } from '../shop/shop.service';
import { Material } from '../shared/classes/material.service';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [FormsModule, MoneyPipe],
  styleUrls: ['./admin.scss'],
  template: `
  <h4>Заказы</h4>
  <p>
    <span class="chip chip-filter" [class.on]="!filter" (click)="setFilter('')">Все</span>
    @for (st of statuses; track st) {
      <span class="chip chip-filter" [class.on]="filter === st" (click)="setFilter(st)">{{ statusText[st] }}</span>
    }
  </p>
  <div class="panel">
    <table class="striped">
      <thead><tr><th>№</th><th>Макет</th><th>Изделие</th><th>Покупатель</th><th>Сумма</th><th>Оплата</th><th>Статус</th><th>Файлы</th></tr></thead>
      <tbody>
        @for (o of orders; track o.id) {
          <tr>
            <td><b>{{ o.id }}</b><br><small class="muted">{{ o.createdAt }}</small></td>
            <td><a [href]="o.mockupUrl" target="_blank"><img class="thumb" [src]="o.mockupUrl" alt=""></a></td>
            <td>{{ o.productName }}@if (o.brandName) { · {{ o.brandName }} }<br>
              <span class="sw" [style.background]="o.color"></span> {{ o.size }} · {{ o.format }} × {{ o.qty }}</td>
            <td>{{ o.customerName }}<br><small>{{ o.phone }}<br>{{ o.email }}<br>{{ o.city }}, {{ o.address }}</small>
              @if (o.comment) { <br><small class="muted">«{{ o.comment }}»</small> }</td>
            <td>{{ o.total | money }}<br><small class="muted">{{ o.paymentMethod === 'cash' ? 'при получении' : 'картой' }}</small></td>
            <td>
              <select class="browser-default" [ngModel]="o.paymentStatus" (ngModelChange)="update(o, { paymentStatus: $event })">
                @for (p of payments; track p) { <option [value]="p">{{ paymentText[p] }}</option> }
              </select>
            </td>
            <td>
              <select class="browser-default" [ngModel]="o.status" (ngModelChange)="update(o, { status: $event })">
                @for (st of statuses; track st) { <option [value]="st">{{ statusText[st] }}</option> }
              </select>
            </td>
            <td class="row-actions">
              <a class="btn-small teal" [href]="o.printUrl" [attr.download]="'order-' + o.id + '-print'" title="Файл для печати"><i class="material-icons">print</i></a>
              <a class="btn-small grey" [href]="o.mockupUrl" [attr.download]="'order-' + o.id + '-mockup.png'" title="Макет"><i class="material-icons">image</i></a>
            </td>
          </tr>
        } @empty { <tr><td colspan="8" class="muted center-align">Заказов нет</td></tr> }
      </tbody>
    </table>
  </div>`,
})
export class AdminOrdersComponent implements OnInit {
  private api = inject(AdminService);
  orders: Order[] = [];
  filter = '';
  statuses = Object.keys(ORDER_STATUS);
  payments = Object.keys(PAYMENT_STATUS);
  statusText = ORDER_STATUS;
  paymentText = PAYMENT_STATUS;

  ngOnInit() { this.load(); }
  load() { this.api.orders(this.filter).subscribe((o) => this.orders = o); }
  setFilter(f: string) { this.filter = f; this.load(); }
  update(o: Order, body: any) {
    this.api.updateOrder(o.id, body).subscribe({
      next: (u) => { Object.assign(o, u); Material.mat(`Заказ №${o.id} обновлён`); },
      error: (e) => Material.mat(e.error?.message || 'Ошибка'),
    });
  }
}
