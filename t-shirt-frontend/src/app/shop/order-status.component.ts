import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ShopService, Order, ShopConfig, ORDER_STATUS, PAYMENT_STATUS } from './shop.service';
import { MoneyPipe } from './money.pipe';
import { Material } from '../shared/classes/material.service';

/** Страница заказа: статус, оплата, отмена */
@Component({
  selector: 'app-order-status',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MoneyPipe],
  styleUrls: ['./shop.scss'],
  template: `
  <div class="page">
    @if (error) {
      <div class="card-panel center-align empty"><h5>{{ error }}</h5><a routerLink="/main" class="btn teal">В редактор</a></div>
    } @else if (order) {
      @if (created) { <div class="card-panel teal lighten-5">Спасибо! Заказ №{{ order.id }} оформлен. Сохраните ссылку на эту страницу, чтобы следить за статусом.</div> }
      <h4 class="page-title">Заказ №{{ order.id }}</h4>
      <div class="row">
        <div class="col s12 m5">
          <div class="card"><div class="card-image mockup"><img [src]="order.mockupUrl" alt="Макет"></div></div>
        </div>
        <div class="col s12 m7">
          <div class="card">
            <div class="card-content">
              <p>
                <span class="status-chip" [class.cancelled]="order.status === 'cancelled'">{{ statusText[order.status] }}</span>
                <span class="status-chip" [class.unpaid]="order.paymentStatus !== 'paid'">{{ paymentText[order.paymentStatus] }}</span>
              </p>
              <p style="margin-top:12px"><b>{{ order.productName }}</b> @if (order.brandName) { · {{ order.brandName }} }</p>
              <p class="color-line">Цвет <span class="swatch" [style.background]="order.color"></span> · размер {{ order.size }} · формат {{ order.format }} · {{ order.qty }} шт.</p>
              <div class="summary">
                <div><span>Товары</span><span>{{ order.unitPrice * order.qty | money: sym }}</span></div>
                <div><span>Доставка</span><span>{{ order.shipping ? (order.shipping | money: sym) : 'бесплатно' }}</span></div>
                <div class="total"><span>Итого</span><span>{{ order.total | money: sym }}</span></div>
              </div>
              <p class="grey-text" style="margin-top:12px">{{ order.customerName }}, {{ order.phone }}<br>{{ order.city }}, {{ order.address }}</p>
            </div>

            @if (order.paymentStatus !== 'paid' && order.status !== 'cancelled' && order.paymentMethod === 'card') {
              <div class="card-action">
                @if (config?.paymentMode === 'stripe') {
                  <button class="btn teal" (click)="payStripe()" [disabled]="busy">Оплатить картой</button>
                } @else {
                  <p><b>Демо-оплата</b> — деньги не списываются. Подключите Stripe в настройках сервера для настоящих платежей.</p>
                  <div class="input-field">
                    <input id="card" [(ngModel)]="card" inputmode="numeric" maxlength="19" placeholder="4242 4242 4242 4242">
                    <label for="card" class="active">Номер карты</label>
                  </div>
                  <p class="test-cards">Тестовые карты: 4242 4242 4242 4242 — успешно, 4000 0000 0000 0002 — отказ</p>
                  <button class="btn teal" (click)="demoPay()" [disabled]="busy">Оплатить {{ order.total | money: sym }}</button>
                }
              </div>
            }
            @if (order.status === 'new' && order.paymentStatus !== 'paid') {
              <div class="card-action"><button class="btn-flat red-text" (click)="cancel()" [disabled]="busy">Отменить заказ</button></div>
            }
          </div>
          <a routerLink="/my-orders" class="btn-flat teal-text"><i class="material-icons left">list</i>Мои заказы</a>
        </div>
      </div>
    } @else {
      <p class="center-align grey-text" style="margin-top:60px">Загрузка…</p>
    }
  </div>`,
})
export class OrderStatusComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private shop = inject(ShopService);

  order?: Order;
  config?: ShopConfig;
  error = '';
  busy = false;
  card = '';
  created = false;
  key: string | null = null;
  statusText = ORDER_STATUS;
  paymentText = PAYMENT_STATUS;
  get sym() { return this.config?.currencySymbol; }

  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap;
    this.key = q.get('key');
    this.created = q.has('created');
    if (q.has('paid')) { Material.mat('Оплата получена, спасибо!'); }
    if (q.has('cancelled')) { Material.mat('Оплата отменена'); }
    this.shop.config().subscribe((c) => this.config = c);
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.shop.getOrder(id, this.key).subscribe({
      next: (o) => this.order = o,
      error: (e) => this.error = e.error?.message || 'Заказ не найден',
    });
  }

  demoPay(): void {
    this.busy = true;
    this.shop.demoPay(this.order!.id, this.card, this.key).subscribe({
      next: (o) => { this.order = o; this.busy = false; Material.mat('Оплата прошла успешно'); },
      error: (e) => { this.busy = false; Material.mat(e.error?.message || 'Ошибка оплаты'); },
    });
  }

  payStripe(): void {
    this.busy = true;
    this.shop.pay(this.order!.id, this.key).subscribe({
      next: (r) => window.location.href = r.checkoutUrl,
      error: (e) => { this.busy = false; Material.mat(e.error?.message || 'Ошибка оплаты'); },
    });
  }

  cancel(): void {
    if (!confirm('Отменить заказ?')) { return; }
    this.busy = true;
    this.shop.cancel(this.order!.id, this.key).subscribe({
      next: (o) => { this.order = o; this.busy = false; },
      error: (e) => { this.busy = false; Material.mat(e.error?.message || 'Не удалось отменить'); },
    });
  }
}
