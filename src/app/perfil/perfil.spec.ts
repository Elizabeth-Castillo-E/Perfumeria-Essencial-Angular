import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { Perfil } from './perfil';

describe('Perfil', () => {
  let fixture: ComponentFixture<Perfil>;

  beforeEach(async () => {
    const sesion = {
      usuario: 'cliente', nombre: 'Cliente', email: 'cliente@demo.local', rol: 'CLIENTE',
    };

    await TestBed.configureTestingModule({
      imports: [Perfil],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            sesion: () => sesion,
            obtenerUsuarios: () => [{ ...sesion, apellido: 'Prueba', direccion: '' }],
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Perfil);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('crea el componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
