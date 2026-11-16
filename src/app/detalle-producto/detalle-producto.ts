import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { productos } from '../productos';

@Component({
  selector: 'app-detalle-producto',
  imports: [AsyncPipe, NgIf, RouterLink],
  templateUrl: './detalle-producto.html',
  styleUrl: './detalle-producto.css',
})
export class DetalleProducto {
  private readonly ruta = inject(ActivatedRoute);

  readonly producto$ = this.ruta.paramMap.pipe(
    map((parametros) => productos.find(
      (producto) => String(producto.id) === parametros.get('id'),
    )),
  );

  readonly pesos = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
  });

  precioFinal(precio: number, descuento: number): number {
    return Math.round(precio * (1 - descuento / 100));
  }
}