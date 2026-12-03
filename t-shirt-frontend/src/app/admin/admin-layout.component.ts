import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  styleUrls: ['./admin.scss'],
  template: `
  <div class="admin">
    <aside class="side">
      <div class="logo">QuiqPic · админка</div>
      <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"><i class="material-icons">insights</i><span>Обзор</span></a>
      <a routerLink="/admin/orders" routerLinkActive="active"><i class="material-icons">receipt_long</i><span>Заказы</span></a>
      <a routerLink="/admin/products" routerLinkActive="active"><i class="material-icons">checkroom</i><span>Изделия</span></a>
      <a routerLink="/admin/brands" routerLinkActive="active"><i class="material-icons">sell</i><span>Бренды</span></a>
      <a routerLink="/admin/gallery" routerLinkActive="active"><i class="material-icons">collections</i><span>Галерея</span></a>
      <a routerLink="/admin/settings" routerLinkActive="active"><i class="material-icons">tune</i><span>Цены и шрифты</span></a>
      <a routerLink="/admin/users" routerLinkActive="active"><i class="material-icons">group</i><span>Пользователи</span></a>
      <a routerLink="/main"><i class="material-icons">storefront</i><span>На сайт</span></a>
    </aside>
    <main class="content"><router-outlet /></main>
  </div>`,
})
export class AdminLayoutComponent { }
