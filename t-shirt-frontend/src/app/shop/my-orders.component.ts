import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { forkJoin, of, catchError } from 'rxjs';
import { ShopService, Order, ORDER_STATUS, PAYMENT_STATUS } from './shop.service';
import { AuthServices } from '../shared/layouts/servises/services';
import { MoneyPipe } from './money.pipe';

/** История заказов: из аккаунта + гостевые заказы этого браузера */
@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CommonModule, RouterLink, MoneyPipe],
  styleUrls: ['./shop.scss'],
  template: `
  <div class="page">
    <h4 class="page-title">Мои заказы</h4>
    @if (!auth.isAuthenticated()) {
      <div class="card-panel">Показаны заказы, оформленные в этом браузере.
        <a routerLink="/login" [queryParams]="{ returnUrl: '/my-orders' }">Войдите</a>, чтобы видеть заказы со всех устройств.</div>
    }
    @if (loading) { <p class="grey-text">Загрузка…</p> }
    @else if (!orders.length) {
      <div class="card-panel center-align empty">
        <h5>Заказов пока нет</h5>
        <a routerLink="/main" class="btn teal">Создать дизайн</a>
      </div>
    } @else {
      <div class="card"><div class="card-content">
        @for (o of orders; track o.id) {
          <div class="order-row" (click)="open(o)">
            <img [src]="o.mockupUrl" alt="">
            <div class="grow">
              <b>№{{ o.id }}</b> · {{ o.productName }}, {{ o.size }}, {{ o.format }} × {{ o.qty }}<br>
              <small class="grey-text">{{ o.createdAt }}</small><br>
              <span class="status-chip" [class.cancelled]="o.status === 'cancelled'">{{ statusText[o.status] }}</span>
              <span class="status-chip" [class.unpaid]="o.paymentStatus !== 'paid'">{{ paymentText[o.paymentStatus] }}</span>
            </div>
            <b>{{ o.total | money }}</b>
          </div>
        }
      </div></div>
    }
  </div>`,
})
export class MyOrdersComponent implements OnInit {
  auth = inject(AuthServices);
  private shop = inject(ShopService);
  private router = inject(Router);
  orders: (Order & { key?: string })[] = [];
  loading = true;
  statusText = ORDER_STATUS;
  paymentText = PAYMENT_STATUS;

  ngOnInit(): void {
    const mine$ = this.auth.isAuthenticated() ? this.shop.myOrders().pipe(catchError(() => of([]))) : of([] as Order[]);
    const guest = this.shop.guestOrders();
    const guest$ = guest.length
      ? forkJoin(guest.map((g) => this.shop.getOrder(g.id, g.key).pipe(catchError(() => of(null)))))
      : of([] as (Order | null)[]);
    forkJoin([mine$, guest$]).subscribe(([mine, guestOrders]) => {
      const map = new Map<number, Order & { key?: string }>();
      guestOrders.forEach((o, i) => { if (o) { map.set(o.id, { ...o, key: guest[i].key }); } });
      mine.forEach((o) => map.set(o.id, { ...map.get(o.id), ...o }));
      this.orders = [...map.values()].sort((a, b) => b.id - a.id);
      this.loading = false;
    });
  }

  open(o: Order & { key?: string }): void {
    this.router.navigate(['/orders', o.id], { queryParams: o.key ? { key: o.key } : {} });
  }
}
