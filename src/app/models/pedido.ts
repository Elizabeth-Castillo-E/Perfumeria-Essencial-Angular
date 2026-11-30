import { Sucursal } from './producto';

/** Referencia a un producto y cantidad guardados en el carrito. */
export interface ItemCarrito {
  id: number;
  cantidad: number;
}

/** Copia de los datos del producto en el momento de comprar. */
export interface DetallePedido {
  id: number;
  nombre: string;
  cantidad: number;
  codigo?: string;
  precioOriginal?: number;
  descuento?: number;
  precioUnitario?: number;
  subtotal?: number;
}

/** Compra simulada. Los campos opcionales permiten leer pedidos antiguos. */
export interface Pedido {
  id: number;
  usuario: string;
  fecha: string;
  sucursal: Sucursal;
  total: number;
  productos: DetallePedido[];
  nombreCliente?: string;
  emailCliente?: string;
}
