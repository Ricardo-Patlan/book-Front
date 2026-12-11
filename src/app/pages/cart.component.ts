import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService, extractErrorMessage } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { BookCoverComponent } from '../components/book-cover.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink, BookCoverComponent],
  template: `
    <div class="container page-wrap">
      <div class="page-header">
        <div>
          <h1 class="page-title">Carrito</h1>
          <p class="page-subtitle">{{ cart.count() }} libros</p>
        </div>
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }

      @if (cart.items().length === 0) {
        <div class="card empty-card">
          <p>Tu carrito está vacío.</p>
          <a routerLink="/books" class="btn btn-primary">Ver catálogo</a>
        </div>
      } @else {
        <div class="checkout-layout">
          <div class="card">
            @for (item of cart.items(); track item.bookId) {
              <div class="cart-row">
                <app-book-cover size="thumb" [imageUrl]="item.imageUrl" [title]="item.title" />
                <div class="cart-row-info">
                  <strong>{{ item.title }}</strong>
                  <span class="muted">{{ item.price | currency: 'MXN' : 'symbol-narrow' }} c/u</span>
                </div>
                <input
                  class="input qty-input"
                  type="number"
                  min="1"
                  [ngModel]="item.quantity"
                  (ngModelChange)="cart.setQuantity(item.bookId, $event)"
                />
                <strong class="cart-row-total">{{ item.price * item.quantity | currency: 'MXN' : 'symbol-narrow' }}</strong>
                <button type="button" class="btn btn-danger btn-sm" (click)="cart.remove(item.bookId)">Quitar</button>
              </div>
            }
          </div>

          <form class="card summary" (ngSubmit)="checkout()">
            <h2>Resumen</h2>
            <div class="summary-line">
              <span>Total</span>
              <strong class="price">{{ cart.total() | currency: 'MXN' : 'symbol-narrow' }}</strong>
            </div>
            <label class="field">
              Dirección de envío
              <input class="input" name="shippingAddress" [(ngModel)]="shippingAddress" required minlength="5" />
            </label>
            <label class="field">
              Notas para la entrega
              <textarea class="input" name="notes" rows="2" maxlength="200" [(ngModel)]="notes"></textarea>
            </label>
            <button type="submit" class="btn btn-accent btn-block" [disabled]="processing">
              {{ processing ? 'Redirigiendo a Stripe...' : 'Pagar con Stripe' }}
            </button>
          </form>
        </div>
      }
    </div>
  `,
})
export class CartComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  cart = inject(CartService);

  shippingAddress = '';
  notes = '';
  processing = false;
  error = '';

  ngOnInit() {
    this.shippingAddress = this.auth.user()?.address ?? '';
  }

  async checkout() {
    if (!this.auth.user()) {
      void this.router.navigate(['/login'], { queryParams: { returnUrl: '/cart' } });
      return;
    }
    this.processing = true;
    this.error = '';
    try {
      const { paymentSession } = await this.api.createOrder({
        items: this.cart.items().map(({ bookId, quantity }) => ({ bookId, quantity })),
        shippingAddress: this.shippingAddress.trim(),
        ...(this.notes.trim() ? { notes: this.notes.trim() } : {}),
      });
      this.cart.clear();
      window.location.href = paymentSession.url;
    } catch (err) {
      this.error = extractErrorMessage(err);
      this.processing = false;
    }
  }
}
