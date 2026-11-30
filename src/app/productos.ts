import { Producto } from './models/producto';

/**
 * Catálogo inicial completo de Perfumería Essencial Angular.
 * ProductosService utiliza esta colección al inicializar el almacenamiento
 * y como referencia para completar campos ausentes de registros antiguos.
 */
export const productos: Producto[] = [
  {
    "id": 1,
    "codigo": "FEM-001",
    "nombre": "DKNY Be Delicious Fresh Blossom EDP 100 ML",
    "categoria": "Femeninos",
    "descripcion": "Fragancia floral y frutal, fresca y delicada.",
    "precio": 59992,
    "descuento": 20,
    "imagen": "img/productos/femenino-01.jpg",
    "stock": {
      "chillan": 10,
      "concepcion": 5,
      "santiago": 8
    }
  },
  {
    "id": 2,
    "codigo": "FEM-002",
    "nombre": "La Vie Est Belle Parfum 100 ML",
    "categoria": "Femeninos",
    "descripcion": "Fragancia femenina con notas florales y frutales.",
    "precio": 137752,
    "descuento": 0,
    "imagen": "img/productos/femenino-02.jpg",
    "stock": {
      "chillan": 4,
      "concepcion": 3,
      "santiago": 6
    }
  },
  {
    "id": 3,
    "codigo": "FEM-003",
    "nombre": "Femme Boss 75 ML",
    "categoria": "Femeninos",
    "descripcion": "Fragancia floral y frutal, suave y elegante.",
    "precio": 92990,
    "descuento": 20,
    "imagen": "img/productos/femenino-03.jpg",
    "stock": {
      "chillan": 6,
      "concepcion": 2,
      "santiago": 4
    }
  },
  {
    "id": 4,
    "codigo": "",
    "nombre": "Boss Infinite 100 ML Parfum",
    "categoria": "Masculinos",
    "descripcion": "",
    "precio": 95000,
    "descuento": 0,
    "imagen": "img/productos/masculino-01.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 5,
    "codigo": "",
    "nombre": "Le Male Elixir Absolu 125 ML EDP Men",
    "categoria": "Masculinos",
    "descripcion": "",
    "precio": 162990,
    "descuento": 10,
    "imagen": "img/productos/masculino-02.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 6,
    "codigo": "",
    "nombre": "212 Men Heroes MTV EDP Hombre 90 ML",
    "categoria": "Masculinos",
    "descripcion": "",
    "precio": 99990,
    "descuento": 0,
    "imagen": "img/productos/masculino-03.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 7,
    "codigo": "",
    "nombre": "Moschino Toy 2 Pearl EDP 100 ML",
    "categoria": "Unisex",
    "descripcion": "",
    "precio": 54990,
    "descuento": 25,
    "imagen": "img/productos/unisex-01.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 8,
    "codigo": "",
    "nombre": "Calvin Klein CK One EDT 100 ML",
    "categoria": "Unisex",
    "descripcion": "",
    "precio": 34200,
    "descuento": 0,
    "imagen": "img/productos/unisex-02.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 9,
    "codigo": "",
    "nombre": "Volare Golden Hour EDP 100 ML",
    "categoria": "Unisex",
    "descripcion": "",
    "precio": 24990,
    "descuento": 0,
    "imagen": "img/productos/unisex-03.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 10,
    "codigo": "",
    "nombre": "Set Scandal 80 ML + mini + crema perfumada",
    "categoria": "Sets",
    "descripcion": "",
    "precio": 149990,
    "descuento": 0,
    "imagen": "img/productos/pack-01.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 11,
    "codigo": "",
    "nombre": "Set Scandal Pour Homme 100 ML EDT + 10 ML + gel de baño",
    "categoria": "Sets",
    "descripcion": "",
    "precio": 162990,
    "descuento": 0,
    "imagen": "img/productos/pack-02.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  },
  {
    "id": 12,
    "codigo": "",
    "nombre": "Set Stronger With You 100 ML + 15 ML + gel",
    "categoria": "Sets",
    "descripcion": "",
    "precio": 139990,
    "descuento": 0,
    "imagen": "img/productos/pack-03.jpg",
    "stock": {
      "chillan": 0,
      "concepcion": 0,
      "santiago": 0
    }
  }
];
