import { Injectable, signal } from '@angular/core';
import { Cuenta, DatosCuenta, Resultado, Rol, Sesion, Usuario } from '../models/usuario';
import { guardarCambios, leerLista } from '../utils/almacenamiento';

/** Comparte cuentas, perfiles y sesión de la demostración local. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly claveCuentas = 'essencial_cuentas';
  private readonly clavePerfiles = 'essencial_perfiles';
  private readonly claveSesion = 'essencial_sesion';

  private readonly cuentasDemo: Cuenta[] = [
    { usuario: 'admin', password: 'Admin123!', rol: 'ADMINISTRADOR' },
    { usuario: 'cliente', password: 'Cliente123!', rol: 'CLIENTE' },
  ];

  private readonly perfilesDemo: Usuario[] = [
    { usuario: 'admin', nombre: 'Administrador', email: 'admin@demo.local', rol: 'ADMINISTRADOR' },
    { usuario: 'cliente', nombre: 'Cliente', email: 'cliente@demo.local', rol: 'CLIENTE' },
  ];

  private readonly sesionActual = signal<Sesion | null>(this.leerSesion());
  /** Sesión reactiva que la cabecera puede consultar mediante sesion(). */
  readonly sesion = this.sesionActual.asReadonly();

  /**
 * Recupera la sesión de esta pestaña sin borrar datos cuando el JSON es inválido.
 *
 * @return Sesión válida guardada en esta pestaña o null.
 */
  private leerSesion(): Sesion | null {
    const texto = sessionStorage.getItem(this.claveSesion);
    if (!texto) return null;
    try {
      const valor = JSON.parse(texto) as Sesion | null;
      if (valor && typeof valor.usuario === 'string' &&
          typeof valor.nombre === 'string' && typeof valor.email === 'string' &&
          ['CLIENTE', 'ADMINISTRADOR'].includes(valor.rol)) return valor;
    } catch {
      return null;
    }
    return null;
  }

  /**
 * Guarda solo los datos públicos de la sesión y actualiza la cabecera.
 *
 * @param perfil Datos públicos que se guardarán en la sesión.
 */
  private guardarSesion(perfil: Usuario): void {
    const sesion: Sesion = {
      usuario: perfil.usuario, nombre: perfil.nombre,
      email: perfil.email, rol: perfil.rol,
    };
    sessionStorage.setItem(this.claveSesion, JSON.stringify(sesion));
    this.sesionActual.set(sesion);
  }

  /**
 * Combina perfiles locales y cuentas demo conservando sus roles originales.
 *
 * @return Perfiles demo combinados con los perfiles guardados localmente.
 */
  obtenerUsuarios(): Usuario[] {
    const perfiles = leerLista<Usuario>(this.clavePerfiles);
    const demos = this.perfilesDemo.map((demo) => ({
      ...demo,
      ...perfiles.find((perfil) => perfil.usuario === demo.usuario),
      usuario: demo.usuario,
      rol: demo.rol,
    }));
    return demos.concat(perfiles.filter((perfil) =>
      !demos.some((demo) => demo.usuario === perfil.usuario),
    ));
  }

  /**
 * Comprueba usuario y contraseña, y activa su sesión local.
 *
 * @param usuario Nombre único de la cuenta que se consulta o modifica.
 * @param password Contraseña ficticia introducida en el formulario.
 * @return Resultado de comprobar credenciales y activar la sesión.
 */
  iniciarSesion(usuario: string, password: string): Resultado {
    const cuenta = [...this.cuentasDemo, ...leerLista<Cuenta>(this.claveCuentas)]
      .find((item) => item.usuario.toLowerCase() === usuario.trim().toLowerCase()
        && item.password === password);
    if (!cuenta) return { ok: false, mensaje: 'Usuario o contraseña incorrectos.' };

    const perfil = this.obtenerUsuarios().find((item) => item.usuario === cuenta.usuario);
    if (!perfil) return { ok: false, mensaje: 'La cuenta no tiene un perfil disponible.' };
    this.guardarSesion({ ...perfil, rol: cuenta.rol });
    return { ok: true, mensaje: 'Sesión iniciada.' };
  }

  /** Finaliza la sesión. La pantalla realizará la navegación correspondiente. */
  cerrarSesion(): void {
    sessionStorage.removeItem(this.claveSesion);
    this.sesionActual.set(null);
  }

  /**
 * Crea una cuenta cliente. El formulario valida también RUT, edad y confirmación.
 *
 * @param datos Datos del formulario necesarios para crear la cuenta.
 * @return Resultado del alta de la cuenta cliente.
 */
  registrarCliente(datos: DatosCuenta): Resultado {
    const resultado = this.crearCuenta(datos, 'CLIENTE');
    if (resultado.ok) this.iniciarSesion(datos.usuario, datos.password);
    return resultado;
  }

  /**
 * Crea un usuario desde administración conservando la sesión actual.
 *
 * @param datos Datos del formulario necesarios para crear la cuenta.
 * @param rol Rol asignado a la nueva cuenta.
 * @return Resultado del alta autorizada desde administración.
 */
  crearUsuario(datos: DatosCuenta, rol: Rol): Resultado {
    if (this.sesion()?.rol !== 'ADMINISTRADOR') {
      return { ok: false, mensaje: 'Se requiere una sesión de administrador.' };
    }
    return this.crearCuenta(datos, rol);
  }

  /**
 * Valida las reglas compartidas del alta y guarda cuenta y perfil.
 *
 * @param datos Datos del formulario necesarios para crear la cuenta.
 * @param rol Rol asignado a la nueva cuenta.
 * @return Resultado del proceso de creación de la cuenta.
 */
  private crearCuenta(datos: DatosCuenta, rol: Rol): Resultado {
    const usuario = datos.usuario.trim();
    const nombre = datos.nombre.trim();
    const email = datos.email.trim();
    if (!/^[a-zA-Z0-9_]{3,20}$/.test(usuario) ||
        !/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/.test(nombre) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9\s])\S{6,18}$/.test(datos.password) ||
        !['CLIENTE', 'ADMINISTRADOR'].includes(rol)) {
      return { ok: false, mensaje: 'Revisa usuario, nombre, correo, contraseña y rol.' };
    }
    const cuentas = leerLista<Cuenta>(this.claveCuentas);
    const perfiles = leerLista<Usuario>(this.clavePerfiles);
    const nombres = [...this.cuentasDemo, ...cuentas, ...perfiles];
    if (nombres.some((item) => item.usuario.toLowerCase() === usuario.toLowerCase())) {
      return { ok: false, mensaje: 'Este nombre de usuario ya está registrado.' };
    }

    const perfil: Usuario = {
      usuario, nombre, email, rol,
      apellido: datos.apellido?.trim() ?? '',
      direccion: datos.direccion?.trim() ?? '',
      rut: datos.rut?.trim() ?? '',
      fechaNacimiento: datos.fechaNacimiento ?? '',
    };
    guardarCambios([
      { clave: this.claveCuentas, valor: [...cuentas, { usuario, password: datos.password, rol }] },
      { clave: this.clavePerfiles, valor: [...perfiles, perfil] },
    ]);
    return { ok: true, mensaje: 'Cuenta creada correctamente.' };
  }

  /**
   * Actualiza un perfil autorizado conservando cuenta, rol y contraseña.
   *
   * @param usuario Nombre único de la cuenta que se consulta o modifica.
   * @param cambios Datos modificables del perfil.
   * @return Resultado de la actualización del perfil.
   */
  guardarPerfil(usuario: string, cambios: Pick<Usuario, 'nombre' | 'email' | 'apellido' | 'direccion'>): Resultado {
    const sesion = this.sesion();
    if (!sesion || (sesion.usuario !== usuario && sesion.rol !== 'ADMINISTRADOR')) {
      return { ok: false, mensaje: 'No tienes acceso a ese perfil.' };
    }
    const actual = this.obtenerUsuarios().find((item) => item.usuario === usuario);
    if (!actual) return { ok: false, mensaje: 'Usuario no encontrado.' };
    if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/.test(cambios.nombre.trim()) ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cambios.email.trim())) {
      return { ok: false, mensaje: 'Revisa el nombre y el correo.' };
    }
    const actualizado: Usuario = {
      ...actual,
      nombre: cambios.nombre.trim(), email: cambios.email.trim(),
      apellido: cambios.apellido?.trim() ?? actual.apellido,
      direccion: cambios.direccion?.trim() ?? actual.direccion,
    };
    const perfiles = leerLista<Usuario>(this.clavePerfiles)
      .filter((item) => item.usuario !== usuario);
    guardarCambios([{ clave: this.clavePerfiles, valor: [...perfiles, actualizado] }]);
    if (sesion.usuario === usuario) this.guardarSesion(actualizado);
    return { ok: true, mensaje: 'Perfil actualizado.' };
  }
}
