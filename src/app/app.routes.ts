import { Routes } from '@angular/router';
import { Catalogo } from './catalogo/catalogo';
import { DetalleProducto } from './detalle-producto/detalle-producto';

export const routes: Routes = [
  { path: '', component: Catalogo, pathMatch: 'full' },
  { path: 'producto/:id', component: DetalleProducto },
];