
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Producto } from '../models/producto';

interface ProductoApi {
  _id: string;
  nombre: string;
  categoria: string;
  precio: number;
  imagen: string;
  descripcion: string;
  tallas: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ProductService {

  private apiUrl = 'http://localhost:3000/api/productos';

  constructor(private http: HttpClient) {}

  
obtenerProductos(): Observable<Producto[]> {
  
  return this.http.get<ProductoApi[]>(this.apiUrl).pipe(
    map(productos => {

      const resultado: Producto[] = productos.map(producto => ({
        id: producto._id,
        nombre: producto.nombre,
        categoria: producto.categoria,
        precio: producto.precio,
        imagen: producto.imagen,
        descripcion: producto.descripcion,
        tallas: producto.tallas
      }));

      return resultado;
    })
  );
}




obtenerProductoPorId(id: string): Observable<Producto | undefined> {

  return this.obtenerProductos().pipe(
    map(productos => {

      const encontrado = productos.find(
        producto => producto.id === id
      );

      return encontrado;
    })
  );
}



  obtenerCategorias(): string[] {
    return [
      'Blusas',
      'Pantalones',
      'Chaquetas',
      'Vestidos'
    ];
  }
}

