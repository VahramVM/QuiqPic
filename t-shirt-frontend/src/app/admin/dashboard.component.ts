import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminService } from './admin.service';
import { MoneyPipe } from '../shop/money.pipe';
import { ORDER_STATUS } from '../shop/shop.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterLink, MoneyPipe],
  styleUrls: ['./admin.scss'],
  template: `
  <h4>Обзор</h4>
  @if (s) {
    <div class="tiles">
      <div class="tile"><div class="label">Выручка (оплачено)</div><div class="value">{{ s.revenue | money }}</div></div>
      <div class="tile"><div class="label">Всего заказов</div><div class="value">{{ s.orders }}</div></div>
      <div class="tile"><div class="label">В работе</div><div class="value">{{ s.activeOrders }}</div></div>
      <div class="tile"><div class="label">Пользователей</div><div class="value">{{ s.users }}</div></div>
      <div class="tile"><div class="label">Картинок в галерее</div><div class="value">{{ s.images }}</div></div>
    </div>
    <div class="panel">
      <b>Выручка за 14 дней</b>
      @if (s.byDay.length) {
        <div class="bars">
          @for (d of s.byDay; track d.day) {
            <div class="bar" [style.height.%]="max ? (d.revenue / max) * 100 : 0" [title]="d.day + ': ' + d.orders + ' заказ(ов)'">
              <span>{{ d.day.slice(5) }}</span>
            </div>
          }
        </div><br>
      } @else { <p class="muted">Заказов пока нет</p> }
    </div>
    <div class="panel">
      <b>Заказы по статусам</b>
      <p>@for (b of s.byStatus; track b.status) { <span class="chip">{{ statusText[b.status] }}: {{ b.count }}</span> } @empty { <span class="muted">нет</span> }</p>
      <b>Популярные изделия</b>
      <p>@for (t of s.topProducts; track t.name) { <span class="chip">{{ t.name }} — {{ t.qty }} шт.</span> } @empty { <span class="muted">нет</span> }</p>
      <a routerLink="/admin/orders" class="btn teal">Открыть заказы</a>
    </div>
  } @else { <p class="muted">Загрузка…</p> }`,
})
export class DashboardComponent implements OnInit {
  private api = inject(AdminService);
  s: any;
  max = 0;
  statusText = ORDER_STATUS;
  ngOnInit() {
    this.api.stats().subscribe((s) => { this.s = s; this.max = Math.max(0, ...s.byDay.map((d: any) => d.revenue)); });
  }
}
