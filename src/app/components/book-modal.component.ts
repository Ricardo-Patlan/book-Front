import { Component, EventEmitter, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { extractErrorMessage } from '../services/auth.service';
import { Book } from '../models/api.models';

@Component({
  selector: 'app-book-modal',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="modal-backdrop" (click)="closed.emit()">
      <form class="modal card" (click)="$event.stopPropagation()" (ngSubmit)="save()">
        <div class="modal-header">
          <h2>Nuevo libro</h2>
          <button type="button" class="btn btn-ghost btn-sm" (click)="closed.emit()">Cerrar</button>
        </div>

        @if (error) {
          <div class="alert alert-error">{{ error }}</div>
        }

        <label class="field">
          Título
          <input class="input" name="title" [(ngModel)]="form.title" required />
        </label>
        <label class="field">
          Autor
          <input class="input" name="author" [(ngModel)]="form.author" required />
        </label>
        <div class="field-row">
          <label class="field">
            Género
            <input class="input" name="genre" [(ngModel)]="form.genre" required />
          </label>
          <label class="field">
            Precio
            <input class="input" type="number" min="0" step="0.01" name="price" [(ngModel)]="form.price" required />
          </label>
        </div>
        <label class="field">
          URL de la portada
          <input class="input" type="url" name="imageUrl" [(ngModel)]="form.imageUrl" placeholder="https://..." />
        </label>

        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{ saving ? 'Guardando...' : 'Guardar libro' }}
        </button>
      </form>
    </div>
  `,
})
export class BookModalComponent {
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<Book>();

  private api = inject(ApiService);

  form = { title: '', author: '', genre: '', price: 0, imageUrl: '' };
  saving = false;
  error = '';

  async save() {
    this.saving = true;
    this.error = '';
    try {
      const book = await this.api.createBook({
        title: this.form.title.trim(),
        author: this.form.author.trim(),
        genre: this.form.genre.trim(),
        price: Number(this.form.price),
        ...(this.form.imageUrl.trim() ? { imageUrl: this.form.imageUrl.trim() } : {}),
      });
      this.saved.emit(book);
    } catch (err) {
      this.error = extractErrorMessage(err);
    } finally {
      this.saving = false;
    }
  }
}
