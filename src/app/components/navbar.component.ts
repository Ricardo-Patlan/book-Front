import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartService } from '../services/cart.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container navbar-inner">
        <a routerLink="/books" class="brand">
          <span class="brand-mark">L</span>
          <span>Librería</span>
        </a>

        <nav class="nav-links">
          <a routerLink="/books" routerLinkActive="active" class="nav-link">Catálogo</a>
          <a routerLink="/cart" routerLinkActive="active" class="nav-link">
            Carrito <span class="badge">{{ cart.count() }}</span>
          </a>

          @if (auth.user()) {
            <a routerLink="/my-orders" routerLinkActive="active" class="nav-link">Mis pedidos</a>
            @if (auth.isAdmin()) {
              <a routerLink="/admin" routerLinkActive="active" class="nav-link">Administración</a>
            }
            <a routerLink="/profile" routerLinkActive="active" class="nav-link">
              {{ auth.user()?.name?.split(' ')?.[0] }}
            </a>
            <button type="button" (click)="logout()" class="btn btn-ghost btn-sm">Salir</button>
          } @else {
            <a routerLink="/login" routerLinkActive="active" class="nav-link">Iniciar sesión</a>
            <a routerLink="/register" class="btn btn-accent btn-sm">Registrarse</a>
          }
        </nav>
      </div>
    </header>
  `,
})
export class NavbarComponent {
  auth = inject(AuthService);
  cart = inject(CartService);
  private router = inject(Router);

  logout() {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }
}
