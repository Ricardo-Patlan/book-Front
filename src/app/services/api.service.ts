import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  Book,
  CreateOrderResponse,
  Order,
  OrderStatus,
  Paginated,
} from '../models/api.models';
import { API_URL, AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(
    private http: HttpClient,
    private auth: AuthService,
  ) {}

  findAllBooks(params?: { page?: number; limit?: number; genre?: string }) {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', params.page);
    if (params?.limit) httpParams = httpParams.set('limit', params.limit);
    if (params?.genre && params.genre !== 'ALL') {
      httpParams = httpParams.set('genre', params.genre);
    }
    return firstValueFrom(
      this.http.get<Paginated<Book>>(`${API_URL}/books`, { params: httpParams }),
    );
  }

  findAllGenres() {
    return firstValueFrom(this.http.get<string[]>(`${API_URL}/books/genres`));
  }

  findOneBook(id: number) {
    return firstValueFrom(this.http.get<Book>(`${API_URL}/books/${id}`));
  }

  createBook(payload: {
    title: string;
    author: string;
    genre: string;
    price: number;
    imageUrl?: string;
  }) {
    return firstValueFrom(
      this.http.post<Book>(`${API_URL}/books`, payload, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  updateBook(id: number, payload: Partial<Book>) {
    return firstValueFrom(
      this.http.patch<Book>(`${API_URL}/books/${id}`, payload, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  deleteBook(id: number) {
    return firstValueFrom(
      this.http.delete<Book>(`${API_URL}/books/${id}`, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  createOrder(payload: {
    items: { bookId: number; quantity: number }[];
    shippingAddress: string;
    notes?: string;
  }) {
    return firstValueFrom(
      this.http.post<CreateOrderResponse>(`${API_URL}/orders`, payload, {
        headers: this.auth.authHeaders(),
      }),
    );
  }

  findAllOrders(params?: { page?: number; limit?: number; status?: string }) {
    let httpParams = new HttpParams();
    if (params?.page) httpParams = httpParams.set('page', params.page);
    if (params?.limit) httpParams = httpParams.set('limit', params.limit);
    if (params?.status) httpParams = httpParams.set('status', params.status);
    return firstValueFrom(
      this.http.get<Paginated<Order>>(`${API_URL}/orders`, {
        params: httpParams,
        headers: this.auth.authHeaders(),
      }),
    );
  }

  payOrder(id: string) {
    return firstValueFrom(
      this.http.post<CreateOrderResponse>(
        `${API_URL}/orders/${id}/pay`,
        {},
        { headers: this.auth.authHeaders() },
      ),
    );
  }

  changeOrderStatus(id: string, status: OrderStatus) {
    return firstValueFrom(
      this.http.patch<Order>(
        `${API_URL}/orders/${id}`,
        { status },
        { headers: this.auth.authHeaders() },
      ),
    );
  }
}
