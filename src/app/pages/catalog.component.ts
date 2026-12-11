import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService, extractErrorMessage } from '../services/auth.service';
import { CartService } from '../services/cart.service';
import { Book } from '../models/api.models';
import { BookCoverComponent } from '../components/book-cover.component';
import { BookModalComponent } from '../components/book-modal.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, BookCoverComponent, BookModalComponent],
  template: `
    <div class="container page-wrap">
      <section class="hero">
        <div class="hero-text">
          <p class="hero-kicker">Envíos a todo México</p>
          <h1>Encuentra tu próxima lectura</h1>
          <p>Novelas, clásicos, ciencia e historia. Agrega tus libros al carrito y paga de forma segura con Stripe.</p>
        </div>
        <div class="hero-covers">
          @for (book of heroBooks; track book.id) {
            <app-book-cover class="hero-cover" [imageUrl]="book.imageUrl" [title]="book.title" />
          }
        </div>
      </section>

      <div class="page-header">
        <div>
          <h2 class="page-title">Catálogo</h2>
          <p class="page-subtitle">{{ total }} libros disponibles</p>
        </div>
        @if (auth.isAdmin()) {
          <button type="button" class="btn btn-primary" (click)="showModal = true">+ Agregar libro</button>
        }
      </div>

      <div class="chips">
        @for (g of genres; track g) {
          <button type="button" class="chip" [class.active]="genre === g" (click)="selectGenre(g)">
            {{ g === 'ALL' ? 'Todos' : g }}
          </button>
        }
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }

      @if (loading) {
        <p class="muted">Cargando libros...</p>
      } @else if (books.length === 0) {
        <div class="card empty-card">No hay libros con ese filtro.</div>
      } @else {
        <div class="grid">
          @for (book of books; track book.id) {
            <article class="book-card">
              <a [routerLink]="['/books', book.id]" class="book-card-cover">
                <app-book-cover [imageUrl]="book.imageUrl" [title]="book.title" />
                <span class="genre-tag">{{ book.genre }}</span>
              </a>
              <div class="book-card-body">
                <a [routerLink]="['/books', book.id]" class="book-title">{{ book.title }}</a>
                <p class="muted">{{ book.author }}</p>
                <p class="price">{{ book.price | currency: 'MXN' : 'symbol-narrow' }}</p>
                <button type="button" class="btn btn-primary btn-block" (click)="addToCart(book)">Agregar</button>
              </div>
            </article>
          }
        </div>

        <div class="pagination">
          <button type="button" class="btn btn-secondary btn-sm" [disabled]="page <= 1" (click)="changePage(-1)">Anterior</button>
          <span>Página {{ page }} de {{ lastPage }}</span>
          <button type="button" class="btn btn-secondary btn-sm" [disabled]="page >= lastPage" (click)="changePage(1)">Siguiente</button>
        </div>
      }

      @if (notice) {
        <div class="toast">{{ notice }}</div>
      }

      @if (showModal) {
        <app-book-modal (closed)="showModal = false" (saved)="onSaved()" />
      }
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  private api = inject(ApiService);
  private cart = inject(CartService);
  auth = inject(AuthService);

  books: Book[] = [];
  heroBooks: Book[] = [];
  genres: string[] = ['ALL'];
  genre = 'ALL';
  page = 1;
  lastPage = 1;
  total = 0;
  loading = true;
  error = '';
  notice = '';
  showModal = false;
  private noticeTimer?: ReturnType<typeof setTimeout>;

  async ngOnInit() {
    await Promise.all([this.loadGenres(), this.loadBooks()]);
    this.heroBooks = this.books.filter((book) => book.imageUrl).slice(0, 3);
  }

  async loadGenres() {
    try {
      this.genres = ['ALL', ...(await this.api.findAllGenres())];
    } catch (err) {
      this.error = extractErrorMessage(err);
    }
  }

  async loadBooks() {
    this.loading = true;
    this.error = '';
    try {
      const res = await this.api.findAllBooks({ page: this.page, limit: 8, genre: this.genre });
      this.books = res.data;
      this.total = res.meta.total;
      this.lastPage = Math.max(res.meta.lastPage, 1);
    } catch (err) {
      this.error = extractErrorMessage(err);
    } finally {
      this.loading = false;
    }
  }

  selectGenre(genre: string) {
    this.genre = genre;
    this.page = 1;
    void this.loadBooks();
  }

  changePage(step: number) {
    this.page += step;
    void this.loadBooks();
  }

  addToCart(book: Book) {
    this.cart.add(book);
    this.notice = `"${book.title}" se agregó al carrito`;
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => (this.notice = ''), 3000);
  }

  async onSaved() {
    this.showModal = false;
    await Promise.all([this.loadGenres(), this.loadBooks()]);
  }
}
