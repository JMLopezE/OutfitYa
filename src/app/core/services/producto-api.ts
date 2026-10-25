
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductoApi {
  _id?: string;
  id?: number;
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
export class ProductoApiService {
  private apiUrl = 'http://localhost:3000/api/productos';

  constructor(private http: HttpClient) {}

  obtenerProductos(): Observable<ProductoApi[]> {
    return this.http.get<ProductoApi[]>(this.apiUrl);
  }

  obtenerProducto(id: string): Observable<ProductoApi> {
    return this.http.get<ProductoApi>(`${this.apiUrl}/${id}`);
  }
}
