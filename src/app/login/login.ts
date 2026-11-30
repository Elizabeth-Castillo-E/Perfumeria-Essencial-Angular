import { NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Formulario de ingreso para las cuentas locales de Essencial. */
@Component({
  selector: 'app-login',
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  mensaje = '';

  readonly formulario = new FormGroup({
    usuario: new FormControl('', {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.pattern(/\S/),
      ],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  /** Comprueba las credenciales y abre el catálogo cuando el ingreso es válido. */
  enviar(): void {
    this.mensaje = '';
    this.formulario.markAllAsTouched();

    if (this.formulario.invalid) {
      return;
    }

    const datos = this.formulario.getRawValue();

    try {
      const resultado = this.auth.iniciarSesion(
        datos.usuario,
        datos.password,
      );

      if (!resultado.ok) {
        this.mensaje = resultado.mensaje;
        return;
      }

      void this.router.navigateByUrl('/');
    } catch {
      this.mensaje =
        'No se pudo acceder a los datos locales. Inténtalo nuevamente.';
    }
  }

  /** Vacía los campos y retira el mensaje anterior. */
  limpiar(): void {
    this.formulario.reset();
    this.mensaje = '';
  }
}