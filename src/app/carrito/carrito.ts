import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Sucursal } from '../models/producto';
import { AuthService } from '../services/auth.service';
import { ComprasService, LineaCarrito } from '../services/compras.service';

/** Presenta el carrito y confirma una compra local según el stock de la sucursal. */
@Component({
  selector: 'app-carrito',
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './carrito.html',
  styleUrl: './carrito.css',
})
export class Carrito implements OnInit {
  readonly auth = inject(AuthService);
  private readonly compras = inject(ComprasService);
  private readonly router = inject(Router);
  lineas: LineaCarrito[] = [];
  resumen = { original: 0, descuento: 0, total: 0 };
  mensaje = '';
  exito = false;
  readonly pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
  readonly formulario = new FormGroup({
    sucursal: new FormControl<Sucursal | ''>('', { nonNullable: true, validators: [Validators.required] }),
  });

  /** Comprueba el rol dentro del componente y carga el carrito del navegador. */
  ngOnInit(): void {
    const sesion = this.auth.sesion();
    if (!sesion) {
      void this.router.navigateByUrl('/login');
      return;
    }
    if (sesion.rol !== 'CLIENTE') {
      void this.router.navigateByUrl('/');
      return;
    }
    this.cargar();
  }

  /** Actualiza las filas y el resumen sin eliminar un mensaje de compra exitosa. */
  private cargar(): void {
    try {
      this.lineas = this.compras.obtenerLineas();
      this.resumen = this.compras.obtenerResumen();
    } catch {
      this.exito = false;
      this.mensaje = 'No se pudieron leer los datos locales del carrito.';
    }
  }
/**
 * Guarda la nueva cantidad y recalcula las filas, descuentos y total.
 *
 * @param id Identificador del producto seleccionado.
 * @param cantidad Número entero de unidades solicitado.
 */
  cambiarCantidad(id: number, cantidad: number): void {
    this.mensaje = '';
    this.exito = false;
    try {
      const resultado = this.compras.actualizarCantidad(id, cantidad);
      this.exito = resultado.ok;
      this.mensaje = resultado.mensaje;
      this.cargar();
    } catch {
      this.mensaje = 'No se pudo guardar la nueva cantidad.';
    }
  }

  /**
 * Quita todas las unidades del producto seleccionado.
 *
 * @param id Identificador del producto seleccionado.
 */
  quitar(id: number): void {
    this.mensaje = '';
    this.exito = false;
    try {
      this.compras.quitarProducto(id);
      this.cargar();
    } catch {
      this.mensaje = 'No se pudo quitar el producto del carrito.';
    }
  }

  /** Ejecuta la compra simulada después de seleccionar una sucursal. */
  confirmar(): void {
    this.mensaje = '';
    this.exito = false;
    this.formulario.markAllAsTouched();
    const sucursal = this.formulario.controls.sucursal.value;
    if (this.formulario.invalid || sucursal === '') return;
    try {
      const resultado = this.compras.confirmarCompra(sucursal);
      this.exito = resultado.ok;
      this.mensaje = resultado.mensaje;
      this.cargar();
      if (resultado.ok) this.formulario.reset();
    } catch {
      this.mensaje = 'No se pudo completar la compra local. Actualiza la página para comprobar su estado.';
    }
  }
}

