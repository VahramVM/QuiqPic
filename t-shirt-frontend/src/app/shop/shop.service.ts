import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';

export interface ShopConfig {
  shopName: string;
  currency: string;
  currencySymbol: string;
  paymentMode: 'demo' | 'stripe';
  shippingPrice: number;
  freeShippingFrom: number;
  formats: { format: string; formatSize: number; formatPrise: number }[];
}

export interface Order {
  id: number;
  customerName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  comment: string;
  productName: string;
  brandName: string;
  color: string;
  size: string;
  format: string;
  qty: number;
  mockupUrl: string;
  printUrl: string;
  unitPrice: number;
  shipping: number;
  total: number;
  paymentMethod: 'card' | 'cash';
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  status: 'new' | 'paid' | 'printing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
}

export interface Quote { unitPrice: number; qty: number; subtotal: number; shipping: number; total: number; }

export const ORDER_STATUS: Record<string, string> = {
  new: 'Новый', paid: 'Оплачен', printing: 'В печати', shipped: 'Отправлен', delivered: 'Доставлен', cancelled: 'Отменён',
};
export const PAYMENT_STATUS: Record<string, string> = { unpaid: 'Не оплачен', paid: 'Оплачен', refunded: 'Возврат' };

@Injectable({ providedIn: 'root' })
export class ShopService {
  private config$?: Observable<ShopConfig>;

  constructor(private http: HttpClient) { }

  config(): Observable<ShopConfig> {
    return this.config$ ??= this.http.get<ShopConfig>('/api/shop-config').pipe(shareReplay(1));
  }

  quote(body: object): Observable<Quote> {
    return this.http.post<Quote>('/api/orders/quote', body);
  }

  createOrder(body: object): Observable<{ id: number; accessKey: string; total: number; paymentMethod: string; paymentMode: string; checkoutUrl: string | null }> {
    return this.http.post<any>('/api/orders', body);
  }

  getOrder(id: number, key?: string | null): Observable<Order> {
    return this.http.get<Order>(`/api/orders/${id}`, { params: key ? { key } : {} });
  }

  demoPay(id: number, card: string, key?: string | null): Observable<Order> {
    return this.http.post<Order>(`/api/orders/${id}/demo-pay`, { card, key });
  }

  pay(id: number, key?: string | null): Observable<{ checkoutUrl: string }> {
    return this.http.post<{ checkoutUrl: string }>(`/api/orders/${id}/pay`, { key });
  }

  cancel(id: number, key?: string | null): Observable<Order> {
    return this.http.post<Order>(`/api/orders/${id}/cancel`, { key });
  }

  myOrders(): Observable<Order[]> {
    return this.http.get<Order[]>('/api/orders/my');
  }

  /** Гостевые заказы запоминаем в браузере, чтобы их можно было открыть снова */
  rememberGuestOrder(id: number, key: string): void {
    try {
      const list = JSON.parse(localStorage.getItem('guest-orders') || '[]').filter((o: any) => o.id !== id);
      list.unshift({ id, key });
      localStorage.setItem('guest-orders', JSON.stringify(list.slice(0, 20)));
    } catch { /* приватный режим */ }
  }

  guestOrders(): { id: number; key: string }[] {
    try { return JSON.parse(localStorage.getItem('guest-orders') || '[]'); } catch { return []; }
  }
}
