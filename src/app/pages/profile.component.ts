import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService, extractErrorMessage } from '../services/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="container page-wrap narrow">
      <form class="card form-card" (ngSubmit)="save()">
        <h1>Mi cuenta</h1>
        <p class="muted">
          {{ auth.user()?.email }} · {{ auth.isAdmin() ? 'Administrador' : 'Cliente' }}
        </p>

        @if (error) {
          <div class="alert alert-error">{{ error }}</div>
        }
        @if (success) {
          <div class="alert alert-success">{{ success }}</div>
        }

        <label class="field">
          Nombre
          <input class="input" name="name" [(ngModel)]="form.name" required minlength="2" />
        </label>
        <label class="field">
          Teléfono
          <input class="input" type="tel" name="phone" [(ngModel)]="form.phone" minlength="10" maxlength="15" />
        </label>
        <label class="field">
          Dirección
          <input class="input" name="address" [(ngModel)]="form.address" minlength="5" />
        </label>

        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{ saving ? 'Guardando...' : 'Guardar cambios' }}
        </button>
      </form>
    </div>
  `,
})
export class ProfileComponent implements OnInit {
  auth = inject(AuthService);

  form = { name: '', phone: '', address: '' };
  saving = false;
  error = '';
  success = '';

  ngOnInit() {
    const user = this.auth.user();
    this.form = {
      name: user?.name ?? '',
      phone: user?.phone ?? '',
      address: user?.address ?? '',
    };
  }

  async save() {
    this.saving = true;
    this.error = '';
    this.success = '';
    try {
      await this.auth.updateProfile({
        name: this.form.name.trim(),
        ...(this.form.phone.trim() ? { phone: this.form.phone.trim() } : {}),
        ...(this.form.address.trim() ? { address: this.form.address.trim() } : {}),
      });
      this.success = 'Datos actualizados';
    } catch (err) {
      this.error = extractErrorMessage(err);
    } finally {
      this.saving = false;
    }
  }
}
