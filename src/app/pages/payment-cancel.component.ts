import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-cancel',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container page-wrap narrow">
      <div class="card result-card">
        <div class="result-icon cancel">✕</div>
        <h1>Pago cancelado</h1>
        <p class="muted">Tu pedido quedó como Pendiente. Puedes pagarlo cuando quieras desde Mis pedidos.</p>
        <div class="result-actions">
          <a routerLink="/my-orders" class="btn btn-primary">Ir a mis pedidos</a>
          <a routerLink="/books" class="btn btn-secondary">Volver al catálogo</a>
        </div>
      </div>
    </div>
  `,
})
export class PaymentCancelComponent {}
