import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Book, Order, OrderStatus, STATUS_NAMES } from '../models/api.models';
import { BookCoverComponent } from '../components/book-cover.component';
import { BookModalComponent } from '../components/book-modal.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CurrencyPipe, DatePipe, FormsModule, BookCoverComponent, BookModalComponent],
  template: `
    <div class="container page-wrap">
      <div class="page-header">
        <div>
          <h1 class="page-title">Administración</h1>
          <p class="page-subtitle">Libros del catálogo y pedidos de todos los clientes</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="showModal = true">+ Agregar libro</button>
      </div>

      @if (error) {
        <div class="alert alert-error">{{ error }}</div>
      }
      @if (notice) {
        <div class="toast">{{ notice }}</div>
      }

      <div class="card">
        <h2>Libros</h2>
        <table class="table">
          <thead>
            <tr>
              <th></th>
              <th>Título</th>
              <th>Autor</th>
              <th>Género</th>
              <th>Precio</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (book of books; track book.id) {
              <tr>
                <td><app-book-cover size="thumb" [imageUrl]="book.imageUrl" [title]="book.title" /></td>
                <td><strong>{{ book.title }}</strong></td>
                <td>{{ book.author }}</td>
                <td>{{ book.genre }}</td>
                <td>
                  <input
                    class="input price-input"
                    type="number"
                    min="0"
                    step="0.01"
                    [ngModel]="book.price"
                    (change)="updatePrice(book, $any($event.target).value)"
                  />
                </td>
                <td><button type="button" class="btn btn-danger btn-sm" (click)="remove(book)">Eliminar</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      <div class="card">
        <h2>Pedidos</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Cliente</th>
              <th>Dirección</th>
              <th>Total</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            @for (order of orders; track order.id) {
              <tr>
                <td>{{ order.createdAt | date: 'short' }}</td>
                <td>{{ order.userEmail }}</td>
                <td>{{ order.shippingAddress }}</td>
                <td>{{ order.totalAmount | currency: 'MXN' : 'symbol-narrow' }}</td>
                <td>
                  <select class="input" [ngModel]="order.status" (ngModelChange)="changeStatus(order, $event)">
                    @for (s of statuses; track s) {
                      <option [value]="s">{{ statusNames[s] }}</option>
                    }
                  </select>
                </td>
              </tr>
            } @empty {
              <tr><td colspan="5" class="muted">No hay pedidos.</td></tr>
            }
          </tbody>
        </table>
      </div>

      @if (showModal) {
        <app-book-modal (closed)="showModal = false" (saved)="onSaved()" />
      }
    </div>
  `,
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);

  books: Book[] = [];
  orders: Order[] = [];
  statuses = Object.keys(STATUS_NAMES) as OrderStatus[];
  statusNames = STATUS_NAMES;
  showModal = false;
  error = '';
  notice = '';

  ngOnInit() {
    void this.load();
  }

  async load() {
    try {
      const [books, orders] = await Promise.all([
        this.api.findAllBooks({ limit: 100 }),
        this.api.findAllOrders({ limit: 50 }),
      ]);
      this.books = books.data;
      this.orders = orders.data;
    } catch (err) {
      this.error = extractErrorMessage(err);
    }
  }

  private showNotice(text: string) {
    this.notice = text;
    setTimeout(() => (this.notice = ''), 3000);
  }

  async updatePrice(book: Book, value: string) {
    try {
      await this.api.updateBook(book.id, { price: Number(value) });
      this.showNotice('Precio actualizado');
    } catch (err) {
      this.error = extractErrorMessage(err);
    }
  }

  async remove(book: Book) {
    if (!confirm(`¿Eliminar "${book.title}" del catálogo?`)) return;
    try {
      await this.api.deleteBook(book.id);
      this.showNotice('Libro eliminado');
      await this.load();
    } catch (err) {
      this.error = extractErrorMessage(err);
    }
  }

  async changeStatus(order: Order, status: OrderStatus) {
    try {
      await this.api.changeOrderStatus(order.id, status);
      order.status = status;
      this.showNotice('Estado actualizado');
    } catch (err) {
      this.error = extractErrorMessage(err);
    }
  }

  async onSaved() {
    this.showModal = false;
    this.showNotice('Libro agregado al catálogo');
    await this.load();
  }
}
