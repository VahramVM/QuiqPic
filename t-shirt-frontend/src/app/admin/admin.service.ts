import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Order } from '../shop/shop.service';

const API = '/api/admin';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private http = inject(HttpClient);

  stats() { return this.http.get<any>(`${API}/stats`); }

  orders(status = '') { return this.http.get<Order[]>(`${API}/orders`, { params: status ? { status } : {} }); }
  updateOrder(id: number, body: { status?: string; paymentStatus?: string }) { return this.http.put<Order>(`${API}/orders/${id}`, body); }

  images() { return this.http.get<any[]>(`${API}/images`); }
  addImages(fd: FormData) { return this.http.post<any[]>(`${API}/images`, fd); }
  updateImage(id: number, fd: FormData) { return this.http.put<any>(`${API}/images/${id}`, fd); }
  deleteImage(id: number) { return this.http.delete(`${API}/images/${id}`); }
  renameTheme(from: string, to: string) { return this.http.put(`${API}/themes/rename`, { from, to }); }

  products() { return this.http.get<any[]>(`${API}/products`); }
  saveProduct(id: number | null, fd: FormData) {
    return id ? this.http.put<any>(`${API}/products/${id}`, fd) : this.http.post<any>(`${API}/products`, fd);
  }
  deleteProduct(id: number) { return this.http.delete(`${API}/products/${id}`); }
  addMockup(productId: number, fd: FormData) { return this.http.post<any>(`${API}/products/${productId}/mockups`, fd); }
  deleteMockup(id: number) { return this.http.delete(`${API}/mockups/${id}`); }

  brands() { return this.http.get<any[]>(`${API}/brands`); }
  saveBrand(id: number | null, fd: FormData) {
    return id ? this.http.put<any>(`${API}/brands/${id}`, fd) : this.http.post<any>(`${API}/brands`, fd);
  }
  deleteBrand(id: number) { return this.http.delete(`${API}/brands/${id}`); }

  fonts() { return this.http.get<any[]>('/api/font'); }
  addFont(name: string, value: string) { return this.http.post(`${API}/fonts`, { name, value }); }
  deleteFont(id: number) { return this.http.delete(`${API}/fonts/${id}`); }

  settings() { return this.http.get<any>(`${API}/settings`); }
  saveSettings(body: any) { return this.http.put(`${API}/settings`, body); }

  users() { return this.http.get<any[]>(`${API}/users`); }
  setRole(id: number, role: string) { return this.http.put(`${API}/users/${id}`, { role }); }
}

export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
