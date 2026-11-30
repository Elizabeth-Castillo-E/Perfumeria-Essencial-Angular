/** Sucursales utilizadas por el proyecto JavaScript original. */
export type Sucursal = 'chillan' | 'concepcion' | 'santiago';

/** Producto del catálogo y existencias por sucursal. */
export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  descripcion: string;
  precio: number;
  descuento: number;
  imagen: string;
  stock: Record<Sucursal, number>;
}