import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, extractErrorMessage } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="container page-wrap narrow">
      <form class="card form-card" (ngSubmit)="submit()">
        <h1>Iniciar sesión</h1>
        <p class="muted">Entra para comprar y ver tus pedidos.</p>

        @if (error) {
          <div class="alert alert-error">{{ error }}</div>
        }

        <label class="field">
          Correo
          <input class="input" type="email" name="email" [(ngModel)]="email" required />
        </label>
        <label class="field">
          Contraseña
          <input class="input" type="password" name="password" [(ngModel)]="password" required />
        </label>

        <button type="submit" class="btn btn-primary btn-block" [disabled]="loading">
          {{ loading ? 'Entrando...' : 'Entrar' }}
        </button>

        <p class="muted center">¿No tienes cuenta? <a routerLink="/register">Regístrate</a></p>
      </form>
    </div>
  `,
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  email = '';
  password = '';
  loading = false;
  error = '';

  async submit() {
    this.loading = true;
    this.error = '';
    try {
      await this.auth.login(this.email.trim(), this.password);
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/books';
      void this.router.navigateByUrl(returnUrl);
    } catch (err) {
      this.error = extractErrorMessage(err);
    } finally {
      this.loading = false;
    }
  }
}
