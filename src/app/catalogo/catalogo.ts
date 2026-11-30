import { NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ComprasService } from '../services/compras.service';
import { ProductosService } from '../services/productos.service';
import { calcularPrecioFinal } from '../utils/precios';

/** Catálogo filtrable con acceso al detalle y al carrito del cliente. */
@Component({
  selector: 'app-catalogo',
  imports: [NgFor, NgIf, FormsModule, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo {
  readonly auth = inject(AuthService);
  private readonly catalogo = inject(ProductosService);
  private readonly compras = inject(ComprasService);
  busqueda = '';
  categoria = '';
  mensaje = '';
  exito = false;
  readonly categorias = ['Femeninos', 'Masculinos', 'Unisex', 'Sets'];
  readonly precioFinal = calcularPrecioFinal;
  readonly pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });

 /**
 * Consulta los productos guardados y aplica los filtros del buscador.
 *
 * @return Productos que coinciden con el nombre y la categoría seleccionados.
 */
  get productosFiltrados() {
    const texto = this.busqueda.trim().toLocaleLowerCase('es-CL');
    return this.catalogo.obtenerProductos().filter((producto) =>
      producto.nombre.toLocaleLowerCase('es-CL').includes(texto) &&
      (this.categoria === '' || producto.categoria === this.categoria),
    );
  }

  /**
 * Agrega una unidad al carrito local y muestra el resultado.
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
