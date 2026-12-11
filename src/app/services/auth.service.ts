import { Injectable, computed, signal } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthResponse, User } from '../models/api.models';

export const API_URL = 'http://localhost:3000/api';
const TOKEN_KEY = 'libreria_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  user = signal<User | null>(null);
  loading = signal<boolean>(true);
  isAdmin = computed(() => this.user()?.role === 'ADMIN');

  constructor(private http: HttpClient) {
    void this.initAuth();
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  authHeaders(): HttpHeaders {
    const token = this.getToken();
    return token
      ? new HttpHeaders({ Authorization: `Bearer ${token}` })
      : new HttpHeaders();
  }

  private saveSession(res: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, res.token);
    this.user.set(res.user);
  }

  private async initAuth() {
    if (!this.getToken()) {
      this.loading.set(false);
      return;
    }
    try {
      const res = await firstValueFrom(
        this.http.get<AuthResponse>(`${API_URL}/auth/verify`, {
          headers: this.authHeaders(),
        }),
      );
      this.saveSession(res);
    } catch {
      this.logout();
    } finally {
      this.loading.set(false);
    }
  }

  async login(email: string, password: string) {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${API_URL}/auth/login`, { email, password }),
    );
    this.saveSession(res);
    return res;
  }

  async register(payload: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    address?: string;
  }) {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${API_URL}/auth/register`, payload),
    );
    this.saveSession(res);
    return res;
  }

  async updateProfile(payload: { name?: string; phone?: string; address?: string }) {
    const res = await firstValueFrom(
      this.http.patch<AuthResponse>(`${API_URL}/auth/profile`, payload, {
        headers: this.authHeaders(),
      }),
    );
    this.saveSession(res);
    return res;
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this.user.set(null);
  }
}

export function extractErrorMessage(err: unknown, fallback = 'Ocurrió un error'): string {
  const e = err as { error?: { message?: string | string[] }; message?: string };
  const raw = e?.error?.message;
  if (Array.isArray(raw)) return raw.join(', ');
  if (typeof raw === 'string') return raw;
  if (typeof e?.message === 'string') return e.message;
  return fallback;
}
