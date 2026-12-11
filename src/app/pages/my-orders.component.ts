import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Order, OrderStatus, STATUS_NAMES } from '../models/api.models';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule],
  template: `
    <div class="container page-wrap">
      <div class="page-header">
        <div>
          <h1 class="page-title">Mis pedidos</h1>
          <p class="page-subtitle">Revisa el estado de tus compras</p>
        </div>
        <div class="header-actions">
          <select class="input" name="status" [(ngModel)]="status" (ngModelChange)="loadOrders()">
            <option value="">Todos</option>
            @for (s of statuses; track s) {
              <option [value]="s">{{ statusNames[s] }}</option>
            }
          </select>
          <button type="button" class="btn btn-secondary" (click)="loadOrders()">Actualizar</button>
        </div>
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }

      @if (loading) {
        <p class="muted">Cargando pedidos...</p>
      } @else if (orders.length === 0) {
        <div class="card empty-card">Todavía no tienes pedidos.</div>
      } @else {
        @for (order of orders; track order.id) {
          <article class="card order-card">
            <div class="order-header">
              <div>
                <strong>Pedido del {{ order.createdAt | date: 'medium' }}</strong>
                <p class="muted small">Envío a: {{ order.shippingAddress }}</p>
              </div>
              <span class="status status-{{ order.status }}">{{ statusNames[order.status] }}</span>
            </div>

            <ul class="order-items">
              @for (item of order.orderItems; track item.bookId) {
                <li>
                  <span>{{ item.title }} × {{ item.quantity }}</span>
                  <span>{{ item.price * item.quantity | currency: 'MXN' : 'symbol-narrow' }}</span>
                </li>
              }
            </ul>

            @if (order.notes) {
              <p class="muted small">Notas: {{ order.notes }}</p>
            }

            <div class="order-footer">
              <strong>Total: {{ order.totalAmount | currency: 'MXN' : 'symbol-narrow' }}</strong>
              <div class="header-actions">
                @if (order.orderReceipts) {
                  <a class="btn btn-secondary btn-sm" [href]="order.orderReceipts.receiptUrl" target="_blank">Ver recibo</a>
                }
                @if (order.status === 'PENDING') {
                  <button type="button" class="btn btn-accent btn-sm" (click)="pay(order)">Pagar</button>
                }
              </div>
            </div>
          </article>
        }
      }
    </div>
  `,
})
export class MyOrdersComponent implements OnInit {
  private api = inject(ApiService);

  orders: Order[] = [];
  status = '';
  statuses = Object.keys(STATUS_NAMES) as OrderStatus[];
  statusNames = STATUS_NAMES;
  loading = true;
  error = '';

  ngOnInit() {
    void this.loadOrders();
  }

  async loadOrders() {
    this.loading = true;
    this.error = '';
    try {
      const res = await this.api.findAllOrders({ limit: 20, status: this.status });
      this.orders = res.data;
    } catch (err) {
      this.error = extractErrorMessage(err);
    } finally {
      this.loading = false;
    }
  }

  async pay(order: Order) {
    try {
      const { paymentSession } = await this.api.payOrder(order.id);
      window.location.href = paymentSession.url;
    } catch (err) {
      this.error = extractErrorMessage(err);
    }
  }
}
