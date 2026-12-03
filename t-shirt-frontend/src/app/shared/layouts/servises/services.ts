import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { User } from '../../interface';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface CurrentUser {
  id: number;
  email: string;
  name: string;
  phone: string;
  role: 'user' | 'admin';
}

@Injectable({
  providedIn: 'root'
})
export class AuthServices {

  private token: string | null = null;
  public user: CurrentUser | null = null;

  constructor(private http: HttpClient) {
    // Восстанавливаем вход после перезагрузки страницы
    this.token = localStorage.getItem('auth-token');
    try {
      this.user = JSON.parse(localStorage.getItem('auth-user') || 'null');
    } catch {
      this.user = null;
    }
  }

  register(user: User): Observable<any> {
    return this.http.post('/api/auth/register', user);
  }

  login(user: User): Observable<{ token: string, user: CurrentUser }> {
    return this.http.post<{ token: string, user: CurrentUser }>('/api/auth/login', user).pipe(
      tap(({ token, user: u }) => {
        localStorage.setItem('auth-token', token);
        localStorage.setItem('auth-user', JSON.stringify(u));
        this.setToken(token);
        this.user = u;
      })
    );
  }

  /** Обновить данные пользователя с сервера (и проверить, что токен ещё действителен) */
  refreshMe(): void {
    if (!this.token) { return; }
    this.http.get<CurrentUser>('/api/auth/me').subscribe({
      next: (u) => {
        this.user = u;
        localStorage.setItem('auth-user', JSON.stringify(u));
      },
      error: (e) => { if (e.status === 401) { this.logout(); } }
    });
  }

  setToken(token: string | null) {
    this.token = token;
  }

  getToken(): string | null {
    return this.token;
  }

  isAuthenticated(): boolean {
    return !!this.token;
  }

  isAdmin(): boolean {
    return this.isAuthenticated() && this.user?.role === 'admin';
  }

  logout() {
    this.setToken(null);
    this.user = null;
    localStorage.removeItem('auth-token');
    localStorage.removeItem('auth-user');
  }
}
