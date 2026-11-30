/**
 * Aplica un descuento porcentual y redondea el precio a pesos enteros.
 * @param precio Precio original.
 * @param descuento Porcentaje entre 0 y 100.
 * @returns Precio final.
 */
export function calcularPrecioFinal(precio: number, descuento: number): number {
  return Math.round(precio * (1 - descuento / 100));
}