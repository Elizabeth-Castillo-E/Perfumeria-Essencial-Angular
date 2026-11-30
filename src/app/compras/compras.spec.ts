import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ComprasService } from '../services/compras.service';
import { Compras } from './compras';

describe('Compras', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Compras],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { sesion: () => ({ usuario: 'cliente', nombre: 'Cliente', email: 'cliente@demo.local', rol: 'CLIENTE' }) } },
        { provide: ComprasService, useValue: { obtenerPedidos: () => [] } },
      ],
    }).compileComponents();
  });

  it('crea el componente', async () => {
    const fixture = TestBed.createComponent(Compras);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(fixture.componentInstance).toBeTruthy();
  });
});
