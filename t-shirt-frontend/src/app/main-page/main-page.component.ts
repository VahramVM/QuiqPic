import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthServices } from '../shared/layouts/servises/services';

@Component({
  standalone: false,
  selector: 'app-main-page',
  templateUrl: './main-page.component.html',
  styleUrls: ['./main-page.component.scss']
})
export class MainPageComponent {

  /** true — открыта страница оформления (показываем кнопку «назад в редактор») */
  public preview: boolean = false;

  constructor(public auth: AuthServices, private router: Router) { }

  /** Шаг в шапке: 1 — редактор, 2 — оформление, 3 — заказ и оплата */
  get step(): number {
    const url = this.router.url;
    if (url.startsWith('/order')) { return url.startsWith('/orders') ? 3 : 2; }
    return url.startsWith('/main') ? 1 : 0;
  }

  public logOut() {
    this.auth.logout();
    this.router.navigate(['/main']);
  }

  public redirectPreview(): void {
    this.preview = false;
    this.router.navigate(['/main']);
  }
}
