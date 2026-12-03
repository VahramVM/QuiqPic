import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { LoginPageComponent } from './login-page/login-page.component';
import { AuthLayoutComponent } from './shared/layouts/auth-layout/auth-layout.component';
import { RegisterPageComponent } from './register-page/register-page.component';
import { SiteLayoutComponent } from './shared/layouts/site-layout/site-layout.component';
import { adminGuard } from './shared/classes/authguard';
import { MainPageComponent } from './main-page/main-page.component';
import { ShopingPageComponent } from './shoping-page/shoping-page.component';
import { OrderStatusComponent } from './shop/order-status.component';
import { MyOrdersComponent } from './shop/my-orders.component';

const routes: Routes = [
  {
    path: '', component: AuthLayoutComponent, children: [
      { path: '', redirectTo: '/main', pathMatch: 'full' },
      { path: 'login', component: LoginPageComponent, title: 'Вход — QuiqPic' },
      { path: 'register', component: RegisterPageComponent, title: 'Регистрация — QuiqPic' },
    ]
  },
  {
    // Редактор доступен всем; вход нужен только для истории заказов на всех устройствах и для админки
    path: '', component: MainPageComponent, children: [
      { path: 'main', component: SiteLayoutComponent, title: 'Редактор — QuiqPic' },
      { path: 'order', component: ShopingPageComponent, title: 'Оформление заказа — QuiqPic' },
      { path: 'orders/:id', component: OrderStatusComponent, title: 'Заказ — QuiqPic' },
      { path: 'my-orders', component: MyOrdersComponent, title: 'Мои заказы — QuiqPic' },
    ]
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  { path: '**', redirectTo: '/main' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'top' })],
  exports: [RouterModule]
})
export class AppRoutingModule { }
