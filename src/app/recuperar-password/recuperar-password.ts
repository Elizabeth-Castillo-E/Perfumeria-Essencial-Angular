import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

/** Valida una solicitud local de recuperación de contraseña. */
@Component({
  selector: 'app-recuperar-password',
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './recuperar-password.html',
  styleUrl: './recuperar-password.css',
})
export class RecuperarPassword {
  mensaje = '';
  readonly formulario = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)],
    }),
  });

  /** Confirma la solicitud simulada cuando el correo tiene un formato válido. */
  enviar(): void {
    this.mensaje = '';
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) return;
    this.mensaje = 'Solicitud de recuperación validada en la simulación.';
  }

  /** Limpia el correo y el mensaje de confirmación. */
  limpiar(): void {
    this.formulario.reset();
    this.mensaje = '';
  }
}
