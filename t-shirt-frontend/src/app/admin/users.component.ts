import { Component, OnInit, inject } from '@angular/core';
import { AdminService } from './admin.service';
import { AuthServices } from '../shared/layouts/servises/services';
import { Material } from '../shared/classes/material.service';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  styleUrls: ['./admin.scss'],
  template: `
  <h4>Пользователи</h4>
  <div class="panel">
    <table class="striped">
      <thead><tr><th>ID</th><th>Email</th><th>Имя</th><th>Телефон</th><th>Заказов</th><th>Роль</th></tr></thead>
      <tbody>
        @for (u of users; track u.id) {
          <tr>
            <td>{{ u.id }}</td><td>{{ u.email }}</td><td>{{ u.name }}</td><td>{{ u.phone }}</td><td>{{ u.orders }}</td>
            <td>
              @if (u.id === me) { <b>{{ u.role === 'admin' ? 'админ' : 'покупатель' }}</b> (вы) }
              @else {
                <button class="btn-small" [class.teal]="u.role === 'admin'" [class.grey]="u.role !== 'admin'" (click)="toggle(u)">
                  {{ u.role === 'admin' ? 'админ' : 'покупатель' }}</button>
              }
            </td>
          </tr>
        }
      </tbody>
    </table>
  </div>`,
})
export class AdminUsersComponent implements OnInit {
  private api = inject(AdminService);
  users: any[] = [];
  me = inject(AuthServices).user?.id;
  ngOnInit() { this.load(); }
  load() { this.api.users().subscribe((u) => this.users = u); }
  toggle(u: any) {
    const role = u.role === 'admin' ? 'user' : 'admin';
    if (!confirm(role === 'admin' ? `Сделать ${u.email} администратором?` : `Убрать права администратора у ${u.email}?`)) { return; }
    this.api.setRole(u.id, role).subscribe({ next: () => this.load(), error: (e) => Material.mat(e.error?.message || 'Ошибка') });
  }
}
