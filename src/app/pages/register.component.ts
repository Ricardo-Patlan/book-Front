import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, extractErrorMessage } from '../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container page-wrap narrow">
      <form class="card form-card" (ngSubmit)="submit()">
        <h1>Crear cuenta</h1>
        <p class="muted">Regístrate para comprar libros.</p>

        @if (error) {
          <div class="alert alert-error">{{ error }}</div>
        }

        <label class="field">
          Nombre
          <input class="input" name="name" [(ngModel)]="form.name" required minlength="2" />
        </label>
        <label class="field">
          Correo
          <input class="input" type="email" name="email" [(ngModel)]="form.email" required />
        </label>
        <label class="field">
          Contraseña
          <input class="input" type="password" name="password" [(ngModel)]="form.password" required />
          <small class="muted">Mínimo 8 caracteres con mayúscula, minúscula, número y símbolo.</small>
        </label>
        <div class="field-row">
          <label class="field">
            Teléfono
            <input class="input" type="tel" name="phone" [(ngModel)]="form.phone" minlength="10" maxlength="15" />
          </label>
          <label class="field">
            Dirección
            <input class="input" name="address" [(ngModel)]="form.address" minlength="5" />
          </label>
        </div>

        <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
          {{ loading ? 'Creando cuenta...' : 'Registrarme' }}
        </button>

        <p class="muted center">¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
      </form>
    </div>
  `,
})
export class RegisterComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  form = { name: '', email: '', password: '', phone: '', address: '' };
  loading = false;
  error = '';

  async submit() {
    this.loading = true;
    this.error = '';
    try {
      await this.auth.register({
        name: this.form.name.trim(),
        email: this.form.email.trim(),
        password: this.form.password,
        ...(this.form.phone.trim() ? { phone: this.form.phone.trim() } : {}),
        ...(this.form.address.trim() ? { address: this.form.address.trim() } : {}),
      });
      void this.router.navigate(['/books']);
    } catch (err) {
      this.error = extractErrorMessage(err);
    } finally {
      this.loading = false;
    }
  }
}
