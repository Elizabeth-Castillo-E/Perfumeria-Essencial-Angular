import { NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Permite al usuario activo actualizar su perfil local. */
@Component({
  selector: 'app-perfil',
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly usuario = this.auth.sesion()?.usuario ?? '';
  mensaje = '';
  exito = false;

  readonly formulario = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/)],
    }),
    apellido: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/\S/), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)],
    }),
    direccion: new FormControl('', { nonNullable: true }),
  });

  /** Carga los datos guardados al abrir la pantalla. */
  ngOnInit(): void {
    if (!this.usuario) {
      void this.router.navigateByUrl('/login');
      return;
    }
    try {
      const perfil = this.auth.obtenerUsuarios().find((item) => item.usuario === this.usuario);
      if (!perfil) {
        this.mensaje = 'No se encontró el perfil de esta cuenta.';
        return;
      }
      this.formulario.setValue({
        nombre: perfil.nombre,
        apellido: perfil.apellido ?? '',
        email: perfil.email,
        direccion: perfil.direccion ?? '',
      });
    } catch {
      this.mensaje = 'No se pudieron leer los datos locales del perfil.';
    }
  }

  /** Guarda los campos editables y actualiza el nombre y correo de la sesión. */
  enviar(): void {
    this.mensaje = '';
    this.exito = false;
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;
    try {
      const resultado = this.auth.guardarPerfil(this.usuario, this.formulario.getRawValue());
      this.exito = resultado.ok;
      this.mensaje = resultado.mensaje;
    } catch {
      this.mensaje = 'No se pudo completar el guardado local. Actualiza la página para comprobar los datos.';
    }
  }

  /** Vacía los campos de edición y los mensajes. */
  limpiar(): void {
    this.formulario.reset();
    this.mensaje = '';
    this.exito = false;
  }
}
