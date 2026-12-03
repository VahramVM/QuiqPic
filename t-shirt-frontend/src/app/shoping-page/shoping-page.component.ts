import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { debounceTime } from 'rxjs';
import { OrderDatasService } from '../shared/layouts/servises/order-datas.service';
import { AuthServices } from '../shared/layouts/servises/services';
import { Products, ProductsColor } from '../shared/interface';
import { ShopService, ShopConfig, Quote } from '../shop/shop.service';
import { MoneyPipe } from '../shop/money.pipe';
import { Material } from '../shared/classes/material.service';

/** Оформление заказа: макет из редактора + доставка + оплата */
@Component({
  selector: 'app-shoping-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MoneyPipe],
  templateUrl: './shoping-page.component.html',
  styleUrls: ['../shop/shop.scss'],
})
export class ShopingPageComponent implements OnInit {
  private order = inject(OrderDatasService);
  private shop = inject(ShopService);
  private auth = inject(AuthServices);
  private http = inject(HttpClient);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  public imageSrc = this.order.imageSrc;
  public hasDesign = this.order.hasDesign();
  public config?: ShopConfig;
  public product?: Products & { id: number; price: number };
  public brands: ProductsColor[] = [];
  public sizes: string[] = [];
  public quote?: Quote;
  public quoteError = '';
  public sending = false;

  public form = this.fb.nonNullable.group({
    size: [this.order.orderDatas.productSize || 'M', Validators.required],
    format: [this.order.format || 'A4', Validators.required],
    qty: [1, [Validators.required, Validators.min(1), Validators.max(50)]],
    name: [this.auth.user?.name || '', Validators.required],
    phone: [this.auth.user?.phone || '', Validators.required],
    email: [this.auth.user?.email || '', [Validators.required, Validators.email]],
    city: ['', Validators.required],
    address: ['', Validators.required],
    comment: [''],
    paymentMethod: ['card' as 'card' | 'cash'],
  });

  get color(): string {
    return this.order.orderDatas.productColor || this.order.orderDatas.colorDefoult || (this.product?.hex?.[0] ?? '#ffffff');
  }
  get brandName(): string { return this.order.orderDatas.brendName; }
  get productName(): string { return this.order.orderDatas.productTypeName || this.product?.name || ''; }

  ngOnInit(): void {
    if (!this.hasDesign) { return; }
    this.shop.config().subscribe((c) => this.config = c);
    this.http.get<any[]>('/api/product').subscribe((list) => {
      this.product = list.find((p) => p.name === this.order.orderDatas.productTypeName) || list[1] || list[0];
      const brand = this.brandName;
      this.http.get<any[]>('/api/productcolor').subscribe((brands) => {
        this.brands = brands;
        const b = brands.find((x) => x.name === brand);
        const productSizes = Object.entries(this.product!.size || {}).filter(([, off]) => !off).map(([s]) => s);
        this.sizes = b ? productSizes.filter((s) => b.size && s in b.size && !(b.size as any)[s]) : productSizes;
        if (!this.sizes.includes(this.form.controls.size.value)) { this.form.controls.size.setValue(this.sizes[0] || 'M'); }
        this.recalc();
      });
    });
    this.form.valueChanges.pipe(debounceTime(250)).subscribe(() => this.recalc());
  }

  private body() {
    const v = this.form.getRawValue();
    return {
      productId: this.product?.id, brandName: this.brandName || undefined, color: this.color,
      size: v.size, format: v.format, qty: v.qty,
    };
  }

  recalc(): void {
    if (!this.product) { return; }
    this.shop.quote(this.body()).subscribe({
      next: (q) => { this.quote = q; this.quoteError = ''; },
      error: (e) => { this.quote = undefined; this.quoteError = e.error?.message || 'Не удалось посчитать цену'; },
    });
  }

  submit(): void {
    if (this.form.invalid || !this.product) {
      this.form.markAllAsTouched();
      Material.mat('Заполните все обязательные поля');
      return;
    }
    this.sending = true;
    const v = this.form.getRawValue();
    this.shop.createOrder({
      ...this.body(), ...v,
      mockupImage: this.order.imageSrc,
      printImage: this.order.printImage,
    }).subscribe({
      next: (res) => {
        this.shop.rememberGuestOrder(res.id, res.accessKey);
        this.order.defaultDatas();
        if (res.checkoutUrl) {
          window.location.href = res.checkoutUrl; // страница оплаты Stripe
        } else {
          this.router.navigate(['/orders', res.id], { queryParams: { key: res.accessKey, created: 1 } });
        }
      },
      error: (e) => {
        this.sending = false;
        Material.mat(e.error?.message || 'Не удалось оформить заказ');
      },
    });
  }

  invalid(name: string): boolean {
    const c = this.form.get(name);
    return !!c && c.invalid && c.touched;
  }
}
