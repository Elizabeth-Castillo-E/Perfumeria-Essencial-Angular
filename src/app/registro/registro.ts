import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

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

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, NgIf, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css',
})
export class Registro {
  mensaje = '';

  readonly formulario = new FormGroup(
    {
      rut: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/\S/)],
      }),
      fechaNacimiento: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, validarEdad],
      }),
      nombreUsuario: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/\S/)],
      }),
      nombre: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/\S/)],
      }),
      apellido: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern(/\S/)],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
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
          Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9])[\s\S]*$/),
        ],
      }),
      passwordConfirm: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
      }),
    },
    { validators: validarContraseñas },
  );

  enviar(): void {
    this.mensaje = '';
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      return;
    }

    this.mensaje = 'Formulario válido. Registro de demostración completado.';
  }

  limpiar(): void {
    this.formulario.reset();
    this.mensaje = '';
  }
}