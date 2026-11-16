import { NgFor, NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { productos } from '../productos';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-catalogo',
  imports: [NgFor, NgIf, FormsModule, RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo {
  busqueda = '';
categoria = '';
readonly categorias = ['Femeninos', 'Masculinos', 'Unisex', 'Sets'];

get productosFiltrados() {
  const texto = this.busqueda.trim().toLocaleLowerCase('es-CL');

  return productos.filter((producto) => {
    const coincideNombre = producto.nombre.toLocaleLowerCase('es-CL').includes(texto);
    const coincideCategoria = this.categoria === '' || producto.categoria === this.categoria;
    return coincideNombre && coincideCategoria;
  });
}
  

  readonly pesos = new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
  });

  precioFinal(precio: number, descuento: number): number {
    return Math.round(precio * (1 - descuento / 100));
  }
}