import { Injectable, inject } from '@angular/core';
import { Producto, Sucursal } from '../models/producto';
import { Resultado } from '../models/usuario';
import { productos as productosIniciales } from '../productos';
import { guardarCambios, leerLista } from '../utils/almacenamiento';
import { calcularPrecioFinal } from '../utils/precios';
import { AuthService } from './auth.service';

/** Catálogo local compartido por las pantallas de productos y compras. */
@Injectable({ providedIn: 'root' })
export class ProductosService {
  private readonly auth = inject(AuthService);
  private readonly clave = 'essencial_productos';

 /**
 * Completa los campos que faltaban en el catálogo de Semana 4.
 * Solo los tres primeros productos tienen stock inicial definido en datos.js.
 * Para los restantes, el administrador deberá ingresar código, descripción y stock.
 *
 * @param item Producto guardado que se adapta al modelo del catálogo.
 * @return Producto con categorías y campos compatibles con la versión Angular.
 */
  private completarProducto(item: Partial<Producto> & { id: number }): Producto {
    const originales: Record<number, { codigo: string; descripcion: string; stock: Record<Sucursal, number> }> = {
      1: { codigo: 'FEM-001', descripcion: 'Fragancia floral y frutal, fresca y delicada.', stock: { chillan: 10, concepcion: 5, santiago: 8 } },
      2: { codigo: 'FEM-002', descripcion: 'Fragancia femenina con notas florales y frutales.', stock: { chillan: 4, concepcion: 3, santiago: 6 } },
      3: { codigo: 'FEM-003', descripcion: 'Fragancia floral y frutal, suave y elegante.', stock: { chillan: 6, concepcion: 2, santiago: 4 } },
    };
    const categorias: Record<string, string> = {
      femeninos: 'Femeninos', masculinos: 'Masculinos', unisex: 'Unisex', packs: 'Sets',
    };
    const original = originales[item.id];
    return {
      id: item.id,
      codigo: item.codigo ?? original?.codigo ?? '',
      nombre: item.nombre ?? '',
      categoria: categorias[item.categoria ?? ''] ?? item.categoria ?? '',
      descripcion: item.descripcion ?? original?.descripcion ?? '',
      precio: item.precio ?? 0,
      descuento: item.descuento ?? 0,
      imagen: item.imagen ?? '',
      stock: {
        chillan: item.stock?.chillan ?? original?.stock.chillan ?? 0,
        concepcion: item.stock?.concepcion ?? original?.stock.concepcion ?? 0,
        santiago: item.stock?.santiago ?? original?.stock.santiago ?? 0,
      },
    };
  }

  /**
 * Recupera el catálogo guardado. Inicializa los 12 productos si la clave no existe.
 *
 * @return Productos guardados o catálogo inicial cuando todavía no existe almacenamiento.
 */
  obtenerProductos(): Producto[] {
    if (localStorage.getItem(this.clave) === null) {
      const iniciales = productosIniciales.map((item) => this.completarProducto(item));
      guardarCambios([{ clave: this.clave, valor: iniciales }]);
    }
    return leerLista<Producto>(this.clave).map((item) => this.completarProducto(item));
  }

  /**
 * Busca un producto por el ID recibido desde una ruta o el carrito.
 *
 * @param id Identificador del producto seleccionado.
 * @return Producto con el ID solicitado o undefined.
 */
  buscarProducto(id: number): Producto | undefined {
    return this.obtenerProductos().find((item) => item.id === id);
  }

  /**
 * Delega el cálculo de precio en la función compartida.
 *
 * @param producto Producto que se consulta, guarda o elimina.
 * @return Precio final redondeado después de aplicar el descuento.
 */
  precioFinal(producto: Producto): number {
    return calcularPrecioFinal(producto.precio, producto.descuento);
  }

 /**
 * Crea o modifica un producto desde administración después de validar sus datos.
 *
 * @param producto Producto que se consulta, guarda o elimina.
 * @return Resultado de guardar el producto y sus existencias.
 */
  guardarProducto(producto: Producto): Resultado {
    if (this.auth.sesion()?.rol !== 'ADMINISTRADOR') {
      return { ok: false, mensaje: 'Se requiere una sesión de administrador.' };
    }
    const stockValido = ['chillan', 'concepcion', 'santiago'].every((sucursal) => {
      const cantidad = producto.stock?.[sucursal as Sucursal];
      return Number.isInteger(cantidad) && cantidad >= 0;
    });
    if (!producto.codigo.trim() || !producto.nombre.trim() ||
        !producto.descripcion.trim() || !producto.imagen.trim() ||
        !['Femeninos', 'Masculinos', 'Unisex', 'Sets'].includes(producto.categoria) ||
        !Number.isInteger(producto.precio) || producto.precio <= 0 ||
        !Number.isFinite(producto.descuento) || producto.descuento < 0 ||
        producto.descuento > 100 || !stockValido ||
        !Number.isInteger(producto.id) || producto.id < 0) {
      return { ok: false, mensaje: 'Revisa los datos del producto y sus existencias.' };
    }
    const lista = this.obtenerProductos();
    const posicion = lista.findIndex((item) => item.id === producto.id);
    if (producto.id !== 0 && posicion < 0) {
      return { ok: false, mensaje: 'El producto que intentas editar ya no existe.' };
    }
    if (posicion >= 0) lista[posicion] = producto;
    else lista.push({ ...producto, id: Math.max(0, ...lista.map((item) => item.id)) + 1 });

    guardarCambios([{ clave: this.clave, valor: lista }]);
    return { ok: true, mensaje: 'Producto guardado.' };
  }

 /**
 * Elimina un producto; los pedidos conservan sus copias históricas.
 *
 * @param id Identificador del producto seleccionado.
 * @return Resultado de eliminar el producto del catálogo.
 */
  eliminarProducto(id: number): Resultado {
    if (this.auth.sesion()?.rol !== 'ADMINISTRADOR') {
      return { ok: false, mensaje: 'Se requiere una sesión de administrador.' };
    }
    const lista = this.obtenerProductos();
    if (!lista.some((item) => item.id === id)) {
      return { ok: false, mensaje: 'Producto no encontrado.' };
    }
    guardarCambios([{ clave: this.clave, valor: lista.filter((item) => item.id !== id) }]);
    return { ok: true, mensaje: 'Producto eliminado.' };
  }
}
