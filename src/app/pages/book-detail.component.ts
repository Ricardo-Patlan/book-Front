import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { Book } from '../models/api.models';
import { BookCoverComponent } from '../components/book-cover.component';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink, BookCoverComponent],
  template: `
    <div class="container page-wrap">
      <a routerLink="/books" class="back-link">← Volver al catálogo</a>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }

      @if (book) {
        <div class="detail card">
          <app-book-cover size="large" [imageUrl]="book.imageUrl" [title]="book.title" />
          <div class="detail-info">
            <span class="genre-tag static">{{ book.genre }}</span>
            <h1>{{ book.title }}</h1>
            <p class="detail-author">{{ book.author }}</p>
            <p class="price big">{{ book.price | currency: 'MXN' : 'symbol-narrow' }}</p>

            <div class="detail-actions">
              <label class="field qty">
                Cantidad
                <input class="input" type="number" min="1" name="quantity" [(ngModel)]="quantity" />
              </label>
              <button type="button" class="btn btn-primary" (click)="addToCart()">Agregar al carrito</button>
              <button type="button" class="btn btn-accent" (click)="buyNow()">Comprar ahora</button>
            </div>
          </div>
        </div>
      } @else if (!error) {
        <p class="muted">Cargando libro...</p>
      }

      @if (notice) {
        <div class="toast">{{ notice }}</div>
      }
    </div>
  `,
})
export class BookDetailComponent implements OnInit {
  private api = inject(ApiService);
  private cart = inject(CartService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  book: Book | null = null;
  quantity = 1;
  error = '';
  notice = '';

  async ngOnInit() {
    try {
      this.book = await this.api.findOneBook(Number(this.route.snapshot.paramMap.get('id')));
    } catch (err) {
      this.error = extractErrorMessage(err);
    }
  }

  addToCart() {
    if (!this.book) return;
    this.cart.add(this.book, Math.max(Number(this.quantity) || 1, 1));
    this.notice = 'Libro agregado al carrito';
    setTimeout(() => (this.notice = ''), 3000);
  }

  buyNow() {
    this.addToCart();
    void this.router.navigate(['/cart']);
  }
}
