/** Roles de la simulación de Perfumería Essencial. */
export type Rol = 'CLIENTE' | 'ADMINISTRADOR';

/** Credenciales locales utilizadas exclusivamente en esta demostración. */
export interface Cuenta {
  usuario: string;
  password: string;
  rol: Rol;
}

/** Datos de perfil guardados por separado de las credenciales. */
export interface Usuario {
  usuario: string;
  nombre: string;
  email: string;
  rol: Rol;
  apellido?: string;
  direccion?: string;
  rut?: string;
  fechaNacimiento?: string;
}
/** Información disponible durante la sesión activa. */
export type Sesion = Pick<Usuario, 'usuario' | 'nombre' | 'email' | 'rol'>;

/** Datos que recibe el servicio al crear una cuenta. */
export interface DatosCuenta {
  usuario: string;
  password: string;
  nombre: string;
  email: string;
  apellido?: string;
  direccion?: string;
  rut?: string;
  fechaNacimiento?: string;
}

/** Resultado que la pantalla puede mostrar al usuario. */
export interface Resultado {
  ok: boolean;
  mensaje: string;
}