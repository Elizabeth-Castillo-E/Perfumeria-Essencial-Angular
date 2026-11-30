import { NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './services/auth.service';
/**
 * Componente raíz que presenta la cabecera, la sesión y las vistas del router.
 */
@Component({
  selector: 'app-root',
  imports: [NgIf, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Finaliza la sesión local y vuelve al catálogo. */
  cerrarSesion(): void {
    this.auth.cerrarSesion();
    void this.router.navigateByUrl('/');
  }
}