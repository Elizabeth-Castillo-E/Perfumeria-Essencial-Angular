import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ComprasService } from '../services/compras.service';
import { ProductosService } from '../services/productos.service';
import { Administracion } from './administracion';

describe('Administracion', () => {
  let fixture: ComponentFixture<Administracion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Administracion],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: {
          sesion: () => ({ usuario: 'admin', nombre: 'Administrador', email: 'admin@demo.local', rol: 'ADMINISTRADOR' }),
          obtenerUsuarios: () => [],
        } },
        { provide: ProductosService, useValue: { obtenerProductos: () => [] } },
        { provide: ComprasService, useValue: { obtenerPedidos: () => [] } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Administracion);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('crea el componente', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });
});
