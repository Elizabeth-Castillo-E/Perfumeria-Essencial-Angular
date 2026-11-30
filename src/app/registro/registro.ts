import { Component, inject } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

/**
 * Comprueba el formato y el dígito verificador del RUT con módulo 11.
 *
 * @param control Control reactivo cuyo valor se valida.
 * @return Errores del dígito verificador o null cuando es válido o está vacío.
 */
function validarRut(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;

  const rut = String(control.value).replace(/[.\-]/g, '').trim().toUpperCase();
  if (!/^[0-9]{7,8}[0-9K]$/.test(rut)) return { rutInvalido: true };

  const numero = rut.slice(0, -1);
  let suma = 0;
  let multiplicador = 2;

  for (let posicion = numero.length - 1; posicion >= 0; posicion--) {
    suma += Number(numero[posicion]) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }

  const resultado = 11 - (suma % 11);
  const esperado = resultado === 11 ? '0' : resultado === 10 ? 'K' : String(resultado);
  return rut.slice(-1) === esperado ? null : { rutInvalido: true };
}

/**
 * Comprueba una fecha real y una edad mínima de 13 años.
 *
 * @param control Control reactivo cuyo valor se valida.
 * @return Errores de fecha o edad mínima, o null cuando pasa la comprobación.
 */
function validarEdad(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }

  const texto = String(control.value);
  const fecha = new Date(texto + 'T00:00:00');
  const hoy = new Date();

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(texto) ||
    Number.isNaN(fecha.getTime()) ||
    fecha.getFullYear() !== Number(texto.slice(0, 4)) ||
    fecha.getMonth() + 1 !== Number(texto.slice(5, 7)) ||
    fecha.getDate() !== Number(texto.slice(8, 10)) ||
    fecha > hoy
  ) {
    return { fechaInvalida: true };
  }

  let edad = hoy.getFullYear() - fecha.getFullYear();
  const mes = hoy.getMonth() - fecha.getMonth();

  if (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) {
    edad--;
  }

  return edad >= 13 ? null : { edadMinima: true };
}

/**
 * Comprueba que la contraseña y su confirmación coincidan.
 *
 * @param formulario Grupo reactivo donde se comparan las contraseñas.
 * @return Error de coincidencia o null cuando las contraseñas coinciden o están incompletas.
 */
function validarContraseñas(
  formulario: AbstractControl,
): ValidationErrors | null {
  const password = formulario.get('password')?.value;
  const confirmacion = formulario.get('passwordConfirm')?.value;

  if (!password || !confirmacion) {
    return null;
  }

  return password === confirmacion
    ? null
    : { contraseñasDistintas: true };
}
/**
 * Formulario reactivo de alta de clientes con RUT, edad y reglas de contraseña.
 *
 * @usageNotes
 * El registro público crea cuentas CLIENTE y utiliza datos locales del navegador.
 */
@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  private readonly auth = inject(AuthService);

  mensaje = '';
  exito = false;

  readonly formulario = new FormGroup(
    {
      rut: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, validarRut],
      }),
      fechaNacimiento: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, validarEdad],
      }),
      nombreUsuario: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/^[a-zA-Z0-9_]{3,20}$/)],
      }),
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.pattern(/\S/),
          Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/),
        ],
      }),
      apellido: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.pattern(/\S/),
          Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/),
        ],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)],
      }),
      direccion: new FormControl('', {
        nonNullable: true,
      }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.minLength(6),
          Validators.maxLength(18),
          Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9\s])\S{6,18}$/),
        ],
      }),
      passwordConfirm: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: validarContraseñas },
  );

  /** Valida el formulario y crea la cuenta cliente mediante AuthService. */
  enviar(): void {
    this.mensaje = '';
    this.exito = false;
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;

    const datos = this.formulario.getRawValue();

    try {
      const resultado = this.auth.registrarCliente({
        usuario: datos.nombreUsuario,
        password: datos.password,
        nombre: datos.nombre,
        apellido: datos.apellido,
        email: datos.email,
        direccion: datos.direccion,
        rut: datos.rut,
        fechaNacimiento: datos.fechaNacimiento,
      });

      this.exito = resultado.ok;
      this.mensaje = resultado.mensaje;
    } catch {
      this.mensaje = 'No se pudo completar el registro local. Comprueba si la cuenta se creó intentando iniciar sesión.';
    }
  }

  /** Restablece los campos y retira los mensajes del formulario. */
  limpiar(): void {
    this.formulario.reset();
    this.mensaje = '';
    this.exito = false;
  }
}
