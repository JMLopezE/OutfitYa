
export interface Producto {
  id: string;
  nombre: string;
  categoria: string;
  precio: number;
  imagen: string;
  descripcion: string;
  tallas: string[];
}

export interface ProductoCarrito {
  producto: Producto;
  cantidad: number;
}
