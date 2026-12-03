import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '', component: AdminLayoutComponent, children: [
      { path: '', loadComponent: () => import('./dashboard.component').then((m) => m.DashboardComponent), title: 'Админка — QuiqPic' },
      { path: 'orders', loadComponent: () => import('./orders.component').then((m) => m.AdminOrdersComponent), title: 'Заказы — админка' },
      { path: 'products', loadComponent: () => import('./products.component').then((m) => m.AdminProductsComponent), title: 'Изделия — админка' },
      { path: 'brands', loadComponent: () => import('./brands.component').then((m) => m.AdminBrandsComponent), title: 'Бренды — админка' },
      { path: 'gallery', loadComponent: () => import('./gallery.component').then((m) => m.AdminGalleryComponent), title: 'Галерея — админка' },
      { path: 'settings', loadComponent: () => import('./settings.component').then((m) => m.AdminSettingsComponent), title: 'Цены и шрифты — админка' },
      { path: 'users', loadComponent: () => import('./users.component').then((m) => m.AdminUsersComponent), title: 'Пользователи — админка' },
    ]
  }
];
