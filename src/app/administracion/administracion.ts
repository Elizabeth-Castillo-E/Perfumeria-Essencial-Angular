import { NgFor, NgIf } from '@angular/common';
import { Component, ElementRef, OnDestroy, OnInit, ViewChild, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Pedido } from '../models/pedido';
import { Producto, Sucursal } from '../models/producto';
import { Rol, Usuario } from '../models/usuario';
import { AuthService } from '../services/auth.service';
import { ComprasService } from '../services/compras.service';
import { ProductosService } from '../services/productos.service';

/** Gestiona productos, usuarios y pedidos de la simulación de Essencial. */
@Component({
  selector: 'app-administracion',
  imports: [NgFor, NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './administracion.html',
  styleUrl: './administracion.css',
})
export class Administracion implements OnInit, OnDestroy {
  readonly auth = inject(AuthService);
  private readonly catalogo = inject(ProductosService);
  private readonly compras = inject(ComprasService);
  private readonly router = inject(Router);
  @ViewChild('archivoImagen') private archivoImagen?: ElementRef<HTMLInputElement>;
  private lector?: FileReader;

  productos: Producto[] = [];
  usuarios: Usuario[] = [];
  pedidos: Pedido[] = [];
  errorGeneral = '';
  mensajeProducto = '';
  productoGuardado = false;
  errorImagen = '';
  cargandoImagen = false;
  mostrarUsuario = false;
  editandoUsuario = false;
  mensajeUsuario = '';
  usuarioGuardado = false;
  readonly categorias = ['Femeninos', 'Masculinos', 'Unisex', 'Sets'];
  readonly sucursales: Record<Sucursal, string> = {
    chillan: 'Chillán', concepcion: 'Concepción', santiago: 'Santiago',
  };
  readonly filtroCliente = new FormControl('', { nonNullable: true });
  private readonly pesos = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' });
  private readonly fechas = new Intl.DateTimeFormat('es-CL', {
    dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Santiago',
  });

  readonly formProducto = new FormGroup({
    id: new FormControl(0, { nonNullable: true }),
    codigo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(30)] }),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)] }),
    categoria: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(Femeninos|Masculinos|Unisex|Sets)$/)] }),
    descripcion: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(1000)] }),
    precio: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)] }),
    descuento: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0), Validators.max(100)] }),
    imagen: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    chillan: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)] }),
    concepcion: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)] }),
    santiago: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0), Validators.pattern(/^\d+$/)] }),
  });

  readonly formUsuario = new FormGroup({
    usuario: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^[a-zA-Z0-9_]{3,20}$/)] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(?=.*[A-Z])(?=.*[0-9])(?=.*[^a-zA-Z0-9\s])\S{6,18}$/)] }),
    rol: new FormControl<Rol>('CLIENTE', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^(CLIENTE|ADMINISTRADOR)$/)] }),
    nombre: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/\S/), Validators.pattern(/^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]{2,50}$/)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email, Validators.pattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)] }),
  });

  /** Comprueba el rol antes de cargar los datos del panel. */
  ngOnInit(): void {
    const sesion = this.auth.sesion();
    if (!sesion) {
      void this.router.navigateByUrl('/login');
      return;
    }
    if (sesion.rol !== 'ADMINISTRADOR') {
      void this.router.navigateByUrl('/');
      return;
    }
    this.actualizar();
  }

  /** Actualiza productos, usuarios e historial con los valores del navegador. */
  actualizar(): void {
    this.errorGeneral = '';
    try {
      this.productos = this.catalogo.obtenerProductos();
      this.usuarios = this.auth.obtenerUsuarios();
      this.pedidos = this.compras.obtenerPedidos();
    } catch {
      this.errorGeneral = 'No se pudieron leer todos los datos locales del panel.';
    }
  }

  /** Restablece el formulario para crear un producto nuevo. */
  nuevoProducto(): void {
    this.cancelarLectura();
    this.formProducto.reset();
    this.errorImagen = '';
    this.mensajeProducto = '';
    this.productoGuardado = false;
    if (this.archivoImagen) this.archivoImagen.nativeElement.value = '';
  }

  /**
 * Carga el producto seleccionado conservando su imagen actual.
 *
 * @param producto Producto que se consulta, guarda o elimina.
 */
  editarProducto(producto: Producto): void {
    this.nuevoProducto();
    this.formProducto.setValue({
      id: producto.id, codigo: producto.codigo, nombre: producto.nombre,
      categoria: producto.categoria, descripcion: producto.descripcion,
      precio: producto.precio, descuento: producto.descuento, imagen: producto.imagen,
      chillan: producto.stock.chillan, concepcion: producto.stock.concepcion,
      santiago: producto.stock.santiago,
    });
  }
/**
 * Lee una imagen JPG, PNG o WebP de hasta 300 KB y prepara su vista previa.
 *
 * @param evento Evento de selección del archivo de imagen.
 */
  seleccionarImagen(evento: Event): void {
    this.cancelarLectura();
    const input = evento.target as HTMLInputElement;
    const archivo = input.files?.[0];
    this.errorImagen = '';
    if (!archivo) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type) ||
        archivo.size === 0 || archivo.size > 300 * 1024) {
      this.errorImagen = 'Selecciona una imagen JPG, PNG o WebP de hasta 300 KB.';
      input.value = '';
      return;
    }
    const lector = new FileReader();
    this.lector = lector;
    this.cargandoImagen = true;
    lector.onload = () => {
      if (this.lector !== lector) return;
      this.cargandoImagen = false;
      if (typeof lector.result === 'string') this.formProducto.controls.imagen.setValue(lector.result);
      else this.errorImagen = 'No se pudo leer la imagen seleccionada.';
    };
    lector.onerror = () => {
      if (this.lector !== lector) return;
      this.cargandoImagen = false;
      this.errorImagen = 'No se pudo leer la imagen seleccionada.';
    };
    lector.readAsDataURL(archivo);
  }

  /** Guarda un producto válido mediante ProductosService. */
  guardarProducto(): void {
    this.mensajeProducto = '';
    this.productoGuardado = false;
    this.formProducto.markAllAsTouched();
    if (this.formProducto.invalid || this.errorImagen || this.cargandoImagen) return;
    const datos = this.formProducto.getRawValue();
    const producto: Producto = {
      id: datos.id, codigo: datos.codigo.trim(), nombre: datos.nombre.trim(),
      categoria: datos.categoria, descripcion: datos.descripcion.trim(),
      precio: datos.precio, descuento: datos.descuento, imagen: datos.imagen,
      stock: { chillan: datos.chillan, concepcion: datos.concepcion, santiago: datos.santiago },
    };
    try {
      const resultado = this.catalogo.guardarProducto(producto);
      if (resultado.ok) {
        this.nuevoProducto();
        this.actualizar();
      }
      this.productoGuardado = resultado.ok;
      this.mensajeProducto = resultado.mensaje;
    } catch {
      this.mensajeProducto = 'No se pudo guardar el producto. Comprueba el espacio del almacenamiento local.';
    }
  }

  /**
 * Elimina el producto elegido después de confirmar la acción.
 *
 * @param producto Producto que se consulta, guarda o elimina.
 */
  eliminarProducto(producto: Producto): void {
    if (!window.confirm('¿Eliminar ' + producto.nombre + '?')) return;
    this.productoGuardado = false;
    try {
      const resultado = this.catalogo.eliminarProducto(producto.id);
      if (resultado.ok) {
        if (this.formProducto.controls.id.value === producto.id) this.nuevoProducto();
        this.actualizar();
      }
      this.productoGuardado = resultado.ok;
      this.mensajeProducto = resultado.mensaje;
    } catch {
      this.mensajeProducto = 'No se pudo eliminar el producto.';
    }
  }

  /** Abre el alta de usuarios y habilita los campos de cuenta y rol. */
  nuevoUsuario(): void {
    this.editandoUsuario = false;
    this.formUsuario.enable();
    this.formUsuario.reset();
    this.mensajeUsuario = '';
    this.usuarioGuardado = false;
    this.mostrarUsuario = true;
  }

/**
 * Permite editar nombre y correo de un usuario existente.
 *
 * @param usuario Nombre único de la cuenta que se consulta o modifica.
 */
  editarUsuario(usuario: Usuario): void {
    this.nuevoUsuario();
    this.editandoUsuario = true;
    this.formUsuario.setValue({
      usuario: usuario.usuario, password: '', rol: usuario.rol,
      nombre: usuario.nombre, email: usuario.email,
    });
    this.formUsuario.controls.usuario.disable();
    this.formUsuario.controls.password.disable();
    this.formUsuario.controls.rol.disable();
  }

  /** Limpia los campos editables conservando la identidad del usuario en edición. */
  limpiarUsuario(): void {
    const datos = this.formUsuario.getRawValue();
    this.formUsuario.reset();
    if (this.editandoUsuario) {
      this.formUsuario.patchValue({ usuario: datos.usuario, rol: datos.rol });
    }
    this.mensajeUsuario = '';
    this.usuarioGuardado = false;
  }

  /** Cierra el editor de usuarios y descarta lo escrito. */
  cancelarUsuario(): void {
    this.nuevoUsuario();
    this.mostrarUsuario = false;
  }

  /** Crea una cuenta o actualiza únicamente el perfil de una cuenta existente. */
  guardarUsuario(): void {
    this.mensajeUsuario = '';
    this.usuarioGuardado = false;
    this.formUsuario.markAllAsTouched();
    if (this.formUsuario.invalid) return;
    const datos = this.formUsuario.getRawValue();
    try {
      const resultado = this.editandoUsuario
        ? this.auth.guardarPerfil(datos.usuario, { nombre: datos.nombre, email: datos.email })
        : this.auth.crearUsuario(datos, datos.rol);
      if (resultado.ok) {
        this.cancelarUsuario();
        this.actualizar();
      }
      this.usuarioGuardado = resultado.ok;
      this.mensajeUsuario = resultado.mensaje;
    } catch {
      this.mensajeUsuario = 'No se pudo guardar el usuario. Actualiza la lista para comprobar los datos.';
    }
  }

/**
 * Usuarios que tienen pedidos guardados, incluidos compradores antiguos.
 *
 * @return Cuentas con pedidos guardados, sin duplicados y ordenadas por nombre.
 */
  get compradores(): string[] {
    return [...new Set(this.pedidos.map((pedido) => pedido.usuario))].sort();
  }

 /**
 * Aplica el filtro del historial por cuenta cliente.
 *
 * @return Pedidos del comprador seleccionado o todos si el filtro está vacío.
 */
  get pedidosFiltrados(): Pedido[] {
    return this.pedidos.filter((pedido) => !this.filtroCliente.value || pedido.usuario === this.filtroCliente.value);
  }

/**
 * Suma los importes históricos de los pedidos visibles.
 *
 * @return Suma de los totales históricos de los pedidos visibles.
 */
  get totalVentas(): number {
    return this.pedidosFiltrados.reduce((suma, pedido) => suma + pedido.total, 0);
  }

  /**
 * Formatea un importe histórico o identifica un campo ausente.
 *
 * @param valor Valor numérico opcional que se presentará como importe.
 * @return Importe formateado o la indicación de que el dato no fue registrado.
 */
  importe(valor: number | undefined): string {
    return typeof valor === 'number' && Number.isFinite(valor) ? this.pesos.format(valor) : 'No registrado';
  }

/**
 * Presenta la fecha de la compra con la hora de Chile.
 *
 * @param texto Fecha guardada que se presentará con hora de Chile.
 * @return Fecha y hora de Chile, o la indicación de una fecha inválida.
 */
  fecha(texto: string): string {
    const valor = new Date(texto);
    return Number.isNaN(valor.getTime()) ? 'No registrada' : this.fechas.format(valor);
  }

  /** Evita que una lectura anterior cambie la imagen de otro producto. */
  private cancelarLectura(): void {
    const lector = this.lector;
    this.lector = undefined;
    if (lector?.readyState === FileReader.LOADING) lector.abort();
    this.cargandoImagen = false;
  }

  /** Cancela una lectura pendiente al abandonar el panel. */
  ngOnDestroy(): void {
    this.cancelarLectura();
  }
}
