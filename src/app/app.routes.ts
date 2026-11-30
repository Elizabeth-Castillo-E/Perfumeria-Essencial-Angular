import { Administracion } from './administracion/administracion';
import { Compras } from './compras/compras';
import { Carrito } from './carrito/carrito';
import { Routes } from '@angular/router';
import { Catalogo } from './catalogo/catalogo';
import { DetalleProducto } from './detalle-producto/detalle-producto';
import { Registro } from './registro/registro';
import { Login } from './login/login';
import { RecuperarPassword } from './recuperar-password/recuperar-password';
import { Perfil } from './perfil/perfil';
/**
 * Rutas que conectan las pantallas de Essencial y el detalle con parámetro ID.
 */
export const routes: Routes = [
  { path: 'administracion', component: Administracion },
  { path: 'compras', component: Compras },
  { path: 'carrito', component: Carrito },
  { path: '', component: Catalogo, pathMatch: 'full' },
  { path: 'producto/:id', component: DetalleProducto },
  { path: 'registro', component: Registro },
  { path: 'login', component: Login },
  { path: 'recuperar-password', component: RecuperarPassword },
  { path: 'perfil', component: Perfil },
];