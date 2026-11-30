import { Injectable, inject } from '@angular/core';
import { DetallePedido, ItemCarrito, Pedido } from '../models/pedido';
import { Producto, Sucursal } from '../models/producto';
import { Resultado } from '../models/usuario';
import { guardarCambios, leerLista } from '../utils/almacenamiento';
import { AuthService } from './auth.service';
import { ProductosService } from './productos.service';

/** Datos calculados para mostrar una fila del carrito. */
export interface LineaCarrito {
  id: number;
  cantidad: number;
  producto: Producto | undefined;
  subtotal: number;
}

/** Mantiene el carrito compartido del navegador y las compras simuladas. */
@Injectable({ providedIn: 'root' })
export class ComprasService {
  private readonly auth = inject(AuthService);
  private readonly productos = inject(ProductosService);
  private readonly claveCarrito = 'essencial_carrito';
  private readonly clavePedidos = 'essencial_pedidos';

 /**
 * Lee cantidades positivas enteras y agrupa IDs repetidos en datos antiguos.
 *
 * @return Líneas válidas del carrito con los IDs repetidos agrupados.
 */
  obtenerCarrito(): ItemCarrito[] {
    if (this.auth.sesion()?.rol !== 'CLIENTE') return [];
    const guardado = leerLista<ItemCarrito>(this.claveCarrito);
    const agrupado = new Map<number, number>();
    for (const item of guardado) {
      if (!item || !Number.isInteger(item.id) || !Number.isSafeInteger(item.cantidad) || item.cantidad <= 0) {
        throw new Error('El carrito guardado contiene una cantidad o un producto inválido.');
      }
      const cantidad = (agrupado.get(item.id) ?? 0) + item.cantidad;
      if (!Number.isSafeInteger(cantidad)) throw new Error('La cantidad del carrito es demasiado grande.');
      agrupado.set(item.id, cantidad);
    }
    return [...agrupado].map(([id, cantidad]) => ({ id, cantidad }));
  }

  /**
 * Añade una unidad. La disponibilidad se comprueba al seleccionar sucursal y comprar.
 *
 * @param id ID del producto a agregar.
 * @return Resultado del proceso de agregado.
 */
  agregarProducto(id: number): Resultado {
    if (this.auth.sesion()?.rol !== 'CLIENTE') {
      return { ok: false, mensaje: 'Ingresa como cliente para agregar productos.' };
    }
    if (!this.productos.buscarProducto(id)) return { ok: false, mensaje: 'Producto no encontrado.' };
    const carrito = this.obtenerCarrito();
    const item = carrito.find((linea) => linea.id === id);
    if (item) {
      if (!Number.isSafeInteger(item.cantidad + 1)) return { ok: false, mensaje: 'Cantidad demasiado grande.' };
      item.cantidad++;
    } else carrito.push({ id, cantidad: 1 });
    guardarCambios([{ clave: this.claveCarrito, valor: carrito }]);
    return { ok: true, mensaje: 'Producto agregado al carrito.' };
  }

  /**
 * Actualiza una línea existente y conserva el carrito si la cantidad es inválida.
 * La disponibilidad por sucursal se comprueba al confirmar la compra.
 *
 * @param id Identificador del producto seleccionado.
 * @param cantidad Número entero de unidades solicitado.
 * @return Resultado de cambiar una cantidad existente.
 */
  actualizarCantidad(id: number, cantidad: number): Resultado {
    if (this.auth.sesion()?.rol !== 'CLIENTE') {
      return { ok: false, mensaje: 'Ingresa como cliente para modificar el carrito.' };
    }
    if (!Number.isSafeInteger(cantidad) || cantidad < 1) {
      return { ok: false, mensaje: 'La cantidad debe ser un número entero mayor o igual a 1.' };
    }
    const carrito = this.obtenerCarrito();
    const item = carrito.find((linea) => linea.id === id);
    if (!item || !this.productos.buscarProducto(id)) {
      return { ok: false, mensaje: 'El producto ya no está disponible. Puedes quitarlo del carrito.' };
    }
    item.cantidad = cantidad;
    guardarCambios([{ clave: this.claveCarrito, valor: carrito }]);
    return { ok: true, mensaje: 'Cantidad actualizada.' };
  }

  /**
 * Quita todas las unidades de la línea seleccionada.
 *
 * @param id Identificador del producto a quitar.
 */
  quitarProducto(id: number): void {
    if (this.auth.sesion()?.rol !== 'CLIENTE') return;
    guardarCambios([{ clave: this.claveCarrito, valor: this.obtenerCarrito().filter((item) => item.id !== id) }]);
  }

  /**
 * Relaciona IDs con precios actuales; mantiene visibles los productos eliminados.
 *
 * @return Líneas del carrito con los productos relacionados.
 */
  obtenerLineas(): LineaCarrito[] {
    const catalogo = this.productos.obtenerProductos();
    return this.obtenerCarrito().map((item) => {
      const producto = catalogo.find((actual) => actual.id === item.id);
      return {
        ...item, producto,
        subtotal: producto ? this.productos.precioFinal(producto) * item.cantidad : 0,
      };
    });
  }

/**
 * Entrega importes para el resumen del carrito.
 *
 * @return Importes originales, descuento y total del carrito.
 */
  obtenerResumen(): { original: number; descuento: number; total: number } {
    const lineas = this.obtenerLineas();
    const original = lineas.reduce((suma, item) => suma + (item.producto?.precio ?? 0) * item.cantidad, 0);
    const total = lineas.reduce((suma, item) => suma + item.subtotal, 0);
    return { original, descuento: original - total, total };
  }

  /**
 * Devuelve compras propias al cliente y todas las compras al administrador.
 *
 * @return Lista de pedidos correspondientes al usuario o todos los pedidos.
 */
  obtenerPedidos(): Pedido[] {
    const sesion = this.auth.sesion();
    if (!sesion) return [];
    return leerLista<Pedido>(this.clavePedidos)
      .filter((pedido) => sesion.rol === 'ADMINISTRADOR' || pedido.usuario === sesion.usuario)
      .sort((a, b) => Date.parse(b.fecha) - Date.parse(a.fecha));
  }

  /**
 * Valida todo el carrito antes de guardar stock, pedido y carrito vacío.
 * Usa los precios actuales y conserva copias históricas en el pedido.
 * Las escrituras se recuperan si falla una operación local.
 *
 * @param sucursal Sucursal donde se comprobarán y descontarán las existencias.
 * @return Resultado de comprobar stock y registrar la compra simulada.
 *
 * @usageNotes
 * Seleccionar una sucursal antes de confirmar. El stock se valida para esa sucursal.
 */
  confirmarCompra(sucursal: Sucursal): Resultado {
    const sesion = this.auth.sesion();
    if (sesion?.rol !== 'CLIENTE') return { ok: false, mensaje: 'Ingresa como cliente para comprar.' };
    if (!['chillan', 'concepcion', 'santiago'].includes(sucursal)) {
      return { ok: false, mensaje: 'Selecciona una sucursal válida.' };
    }
    const carrito = this.obtenerCarrito();
    if (carrito.length === 0) return { ok: false, mensaje: 'El carrito está vacío.' };

    const catalogo = this.productos.obtenerProductos();
    const detalles: DetallePedido[] = [];
    for (const item of carrito) {
      const producto = catalogo.find((actual) => actual.id === item.id);
      if (!producto || !Number.isInteger(producto.stock[sucursal]) || producto.stock[sucursal] < item.cantidad) {
        return { ok: false, mensaje: 'Hay un producto eliminado o sin stock suficiente en esa sucursal.' };
      }
      const precioUnitario = this.productos.precioFinal(producto);
      if (!Number.isFinite(precioUnitario) || precioUnitario < 0) {
        return { ok: false, mensaje: 'Un producto tiene un precio inválido.' };
      }
      detalles.push({
        id: producto.id, nombre: producto.nombre, codigo: producto.codigo,
        cantidad: item.cantidad, precioOriginal: producto.precio,
        descuento: producto.descuento, precioUnitario,
        subtotal: precioUnitario * item.cantidad,
      });
      producto.stock[sucursal] -= item.cantidad;
    }

    const pedidos = leerLista<Pedido>(this.clavePedidos);
    const pedido: Pedido = {
      id: Math.max(Date.now(), ...pedidos.map((item) => item.id + 1)),
      usuario: sesion.usuario, nombreCliente: sesion.nombre, emailCliente: sesion.email,
      fecha: new Date().toISOString(), sucursal,
      total: detalles.reduce((suma, item) => suma + (item.subtotal ?? 0), 0),
      productos: detalles,
    };
    guardarCambios([
      { clave: 'essencial_productos', valor: catalogo },
      { clave: this.clavePedidos, valor: [...pedidos, pedido] },
      { clave: this.claveCarrito, valor: [] },
    ]);
    return { ok: true, mensaje: 'Pago simulado exitosamente. Compra registrada.' };
  }
}
