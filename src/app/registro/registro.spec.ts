import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Registro } from './registro';

describe('Formulario de registro', () => {
  let componente: Registro;
  let fixture: ComponentFixture<Registro>;
  let pagina: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Registro],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(Registro);
    componente = fixture.componentInstance;
    pagina = fixture.nativeElement;

    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('detecta un correo electrónico incorrecto', () => {
    
    const correo = componente.formulario.controls.email;

    
    correo.setValue('correo-invalido');

    
    expect(correo.hasError('email')).toBeTrue();
    expect(correo.valid).toBeFalse();
    expect(componente.formulario.invalid).toBeTrue();
  });

  it('el botón Limpiar vacía los campos y borra el mensaje', async () => {
    
    componente.formulario.setValue({
      rut: '12345678-5',
      fechaNacimiento: '2000-01-15',
      nombreUsuario: 'ana123',
      nombre: 'Ana',
      apellido: 'Pérez',
      email: 'ana@ejemplo.com',
      direccion: 'Av. Principal 123',
      password: 'Perfume1',
      passwordConfirm: 'Perfume1',
    });

    componente.enviar();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(componente.formulario.valid).toBeTrue();
    expect(pagina.querySelector('[role="status"]')).not.toBeNull();

  
    const boton = pagina.querySelector<HTMLButtonElement>(
      'button[type="reset"]',
    );

    expect(boton).not.toBeNull();
    boton!.click();

    await fixture.whenStable();
    fixture.detectChanges();

   
    expect(componente.formulario.getRawValue()).toEqual({
      rut: '',
      fechaNacimiento: '',
      nombreUsuario: '',
      nombre: '',
      apellido: '',
      email: '',
      direccion: '',
      password: '',
      passwordConfirm: '',
    });

    expect(componente.formulario.untouched).toBeTrue();
    expect(componente.mensaje).toBe('');
    expect(pagina.querySelector('[role="status"]')).toBeNull();
  });
});