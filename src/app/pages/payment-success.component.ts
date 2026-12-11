import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-payment-success',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container page-wrap narrow">
      <div class="card result-card">
        <div class="result-icon success">✓</div>
        <h1>¡Pago realizado!</h1>
        <p class="muted">Stripe confirmó tu pago. En unos segundos tu pedido aparecerá como Pagado.</p>
        <div class="result-actions">
          <a routerLink="/my-orders" class="btn btn-primary">Ver mis pedidos</a>
          <a routerLink="/books" class="btn btn-secondary">Seguir comprando</a>
        </div>
      </div>
    </div>
  `,
})
export class PaymentSuccessComponent {}
