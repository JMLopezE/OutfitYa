
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ProductoPedido {
  productoId: string;
  nombre: string;
  talla: string;
  cantidad: number;
  precio: number;
}

export interface Pedido {
  _id: string;
  cliente: {
    nombre: string;
    correo: string;
    telefono: string;
    direccion: string;
  };
  productos: ProductoPedido[];
  total: number;
  estado: string;
  createdAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class PedidoAdminService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/pedidos';

  obtenerPedidos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(this.apiUrl);
  }

  actualizarEstado(
    id: string,
    estado: string
  ): Observable<{ mensaje: string; pedido: Pedido }> {
    return this.http.patch<{ mensaje: string; pedido: Pedido }>(
      `${this.apiUrl}/${id}/estado`,
      { estado }
    );
  }
}

