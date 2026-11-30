import { AsyncPipe, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ComprasService } from '../services/compras.service';
import { ProductosService } from '../services/productos.service';
import { calcularPrecioFinal } from '../utils/precios';

/** Muestra el perfume indicado por el ID de la ruta y permite agregarlo al carrito. */
@Component({
  selector: 'app-detalle-producto',
  imports: [AsyncPipe, NgIf, RouterLink],
  templateUrl: './detalle-producto.html',
  styleUrl: './detalle-producto.css',
})
export class DetalleProducto {
  readonly auth = inject(AuthService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly catalogo = inject(ProductosService);
  private readonly compras = inject(ComprasService);
  mensaje = '';
  exito = false;
  readonly precioFinal = calcularPrecioFinal;
  readonly pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });

  readonly producto$ = this.ruta.paramMap.pipe(
    map((parametros) => {
      this.mensaje = '';
      return this.catalogo.buscarProducto(Number(parametros.get('id')));
    }),
  );

  /**
 * Agrega una unidad del producto seleccionado al carrito local.
 *
 * @param id Identificador del producto seleccionado.
 */
  agregar(id: number): void {
    this.exito = false;
    try {
      const resultado = this.compras.agregarProducto(id);
      this.exito = resultado.ok;
      this.mensaje = resultado.mensaje;
    } catch {
      this.mensaje = 'No se pudo actualizar el carrito local.';
    }
  }
}
