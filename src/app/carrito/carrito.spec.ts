import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ComprasService } from '../services/compras.service';
import { Carrito } from './carrito';

describe('Carrito', () => {
  let fixture: ComponentFixture<Carrito>;

  beforeEach(async () => {
    const compras = jasmine.createSpyObj<ComprasService>('ComprasService', ['obtenerLineas', 'obtenerResumen']);
    compras.obtenerLineas.and.returnValue([]);
    compras.obtenerResumen.and.returnValue({ original: 0, descuento: 0, total: 0 });

    await TestBed.configureTestingModule({
      imports: [Carrito],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { sesion: () => ({ usuario: 'cliente', nombre: 'Cliente', email: 'cliente@demo.local', rol: 'CLIENTE' }) } },
        { provide: ComprasService, useValue: compras },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Carrito);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('crea el componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
