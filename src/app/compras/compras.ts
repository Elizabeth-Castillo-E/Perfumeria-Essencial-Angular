import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Pedido } from '../models/pedido';
import { Sucursal } from '../models/producto';
import { AuthService } from '../services/auth.service';
import { ComprasService } from '../services/compras.service';

/** Historial de compras simuladas realizadas por el cliente activo. */
@Component({
  selector: 'app-compras',
  imports: [NgFor, NgIf, RouterLink],
  templateUrl: './compras.html',
  styleUrl: './compras.css',
})
export class Compras implements OnInit {
  readonly auth = inject(AuthService);
  private readonly compras = inject(ComprasService);
  private readonly router = inject(Router);
  pedidos: Pedido[] = [];
  mensaje = '';

  readonly sucursales: Record<Sucursal, string> = {
    chillan: 'Chillán', concepcion: 'Concepción', santiago: 'Santiago',
  };
  private readonly pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
  private readonly fechas = new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago',
  });

  /** Comprueba la sesión dentro del componente y consulta los pedidos propios. */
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
    try {
      this.pedidos = this.compras.obtenerPedidos();
    } catch {
      this.mensaje = 'No se pudo leer el historial local de compras.';
    }
  }

  /**
 * Formatea importes históricos; identifica datos ausentes en pedidos antiguos.
 *
 * @param valor Valor numérico opcional que se presentará como importe.
 * @return Importe formateado o la indicación de que el dato no fue registrado.
 */
  importe(valor: number | undefined): string {
    return typeof valor === 'number' && Number.isFinite(valor)
      ? this.pesos.format(valor)
      : 'No registrado';
  }

  /**
 * Muestra fecha y hora de Chile o indica que falta una fecha válida.
 *
 * @param texto Fecha guardada que se presentará con hora de Chile.
 * @return Fecha y hora de Chile, o la indicación de una fecha inválida.
 */
  fecha(texto: string): string {
    const fecha = new Date(texto);
    return Number.isNaN(fecha.getTime()) ? 'No registrada' : this.fechas.format(fecha);
  }
}
