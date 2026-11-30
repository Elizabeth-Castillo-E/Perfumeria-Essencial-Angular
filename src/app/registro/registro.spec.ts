import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Registro } from './registro';

describe('Formulario de registro', () => {
  let componente: Registro;
  let fixture: ComponentFixture<Registro>;
  let pagina: HTMLElement;
  let auth: jasmine.SpyObj<AuthService>;

  beforeEach(async () => {
    auth = jasmine.createSpyObj<AuthService>('AuthService', ['registrarCliente']);
    auth.registrarCliente.and.returnValue({ ok: true, mensaje: 'Cuenta creada correctamente.' });

    await TestBed.configureTestingModule({
      imports: [Registro],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: auth },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Registro);
    componente = fixture.componentInstance;
    pagina = fixture.nativeElement;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('detecta un correo electrónico incorrecto', () => {
    // Preparar
    const correo = componente.formulario.controls.email;
    // Actuar
    correo.setValue('correo-invalido');
    // Comprobar
    expect(correo.hasError('email')).toBeTrue();
    expect(correo.valid).toBeFalse();
    expect(componente.formulario.invalid).toBeTrue();
  });

  it('el botón Limpiar vacía los campos y borra el mensaje', async () => {
    // Preparar
    componente.formulario.setValue({
      rut: '12345678-5',
      fechaNacimiento: '2000-01-15',
      nombreUsuario: 'ana123',
      nombre: 'Ana',
      apellido: 'Pérez',
      email: 'ana@ejemplo.com',
      direccion: 'Av. Principal 123',
      password: 'Perfume1!',
      passwordConfirm: 'Perfume1!',
    });
    componente.enviar();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(componente.formulario.valid).toBeTrue();
    expect(auth.registrarCliente).toHaveBeenCalledTimes(1);
    expect(pagina.querySelector('[role="status"]')).not.toBeNull();

    // Actuar
    const boton = pagina.querySelector<HTMLButtonElement>('button[type="reset"]');
    expect(boton).not.toBeNull();
    boton!.click();
    await fixture.whenStable();
    fixture.detectChanges();

    // Comprobar
    expect(componente.formulario.getRawValue()).toEqual({
      rut: '', fechaNacimiento: '', nombreUsuario: '', nombre: '',
      apellido: '', email: '', direccion: '', password: '', passwordConfirm: '',
    });
    expect(componente.formulario.untouched).toBeTrue();
    expect(componente.mensaje).toBe('');
    expect(pagina.querySelector('[role="status"]')).toBeNull();
  });

  it('bloquea el registro cuando las contraseñas son diferentes', () => {
    // Preparar todos los demás campos válidos.
    componente.formulario.setValue({
      rut: '12345678-5',
      fechaNacimiento: '2000-01-15',
      nombreUsuario: 'ana123',
      nombre: 'Ana',
      apellido: 'Pérez',
      email: 'ana@ejemplo.com',
      direccion: '',
      password: 'Perfume1!',
      passwordConfirm: 'OtraClave2!',
    });

    // Actuar.
    componente.enviar();

    // Comprobar el error y que no se solicitó crear la cuenta.
    expect(componente.formulario.hasError('contraseñasDistintas')).toBeTrue();
    expect(componente.formulario.invalid).toBeTrue();
    expect(auth.registrarCliente).not.toHaveBeenCalled();
    expect(componente.exito).toBeFalse();
    expect(componente.mensaje).toBe('');

    // Corregir solo la confirmación permite registrar.
    componente.formulario.controls.passwordConfirm.setValue('Perfume1!');
    componente.enviar();
    expect(componente.formulario.valid).toBeTrue();
    expect(auth.registrarCliente).toHaveBeenCalledTimes(1);
    expect(componente.exito).toBeTrue();
  });

  it('bloquea el registro antes de cumplir 13 años y lo permite al cumplirlos', () => {
    // Preparar una fecha fija y los demás campos válidos.
    jasmine.clock().install();
    try {
      jasmine.clock().mockDate(new Date(2026, 10, 29, 12));
      componente.formulario.setValue({
        rut: '12345678-5',
        fechaNacimiento: '2013-11-30',
        nombreUsuario: 'ana123',
        nombre: 'Ana',
        apellido: 'Pérez',
        email: 'ana@ejemplo.com',
        direccion: '',
        password: 'Perfume1!',
        passwordConfirm: 'Perfume1!',
      });

      // Actuar y comprobar el rechazo antes del cumpleaños 13.
      componente.enviar();
      expect(componente.formulario.controls.fechaNacimiento.hasError('edadMinima')).toBeTrue();
      expect(componente.formulario.invalid).toBeTrue();
      expect(auth.registrarCliente).not.toHaveBeenCalled();
      expect(componente.exito).toBeFalse();

      // Corregir solo la fecha al día en que cumple 13 permite registrar.
      componente.formulario.controls.fechaNacimiento.setValue('2013-11-29');
      componente.enviar();
      expect(componente.formulario.valid).toBeTrue();
      expect(auth.registrarCliente).toHaveBeenCalledTimes(1);
      expect(componente.exito).toBeTrue();
    } finally {
      jasmine.clock().uninstall();
    }
  });
});
