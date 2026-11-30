
/**
 * Lee una lista JSON local conservando los nombres de clave del sitio original.
 *
 * @param clave Nombre de la lista guardada en localStorage.
 * @return Lista recuperada del almacenamiento local.
 */
export function leerLista<T>(clave: string): T[] {
  const texto = localStorage.getItem(clave);
  if (texto === null) return [];

  const valor: unknown = JSON.parse(texto);
  if (!Array.isArray(valor)) {
    throw new Error(`El almacenamiento ${clave} debe contener una lista.`);
  }
  return valor as T[];
}

/**
 * Guarda una operación que modifica varias claves locales.
 * Si una escritura falla, intenta recuperar los valores anteriores.
 *
 * @throws Error de almacenamiento, incluida una recuperación fallida.
 * @param cambios Claves y valores que se guardarán como una operación local relacionada.
 */
export function guardarCambios(cambios: { clave: string; valor: unknown }[]): void {
  const anteriores = cambios.map(({ clave, valor }) => ({
    clave,
    anterior: localStorage.getItem(clave),
    nuevo: JSON.stringify(valor),
  }));
  let escritos = 0;

  try {
    for (const cambio of anteriores) {
      localStorage.setItem(cambio.clave, cambio.nuevo);
      escritos++;
    }
  } catch (error) {
    for (const cambio of anteriores.slice(0, escritos).reverse()) {
      if (cambio.anterior === null) localStorage.removeItem(cambio.clave);
      else localStorage.setItem(cambio.clave, cambio.anterior);
    }
    throw error;
  }
}
