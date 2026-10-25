
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DatosCliente {
  nombre: string;
  correo: string;
  telefono: string;
  direccion: string;
}

export interface RespuestaPedido {
  mensaje: string;
  pedido: {
    _id: string;
    total: number;
    estado: string;
  };
}

export interface PedidoAdmin {
  _id: string;
  cliente: DatosCliente;
  productos: {
    productoId: string;
    nombre: string;
    talla: string;
    cantidad: number;
    precio: number;
  }[];
  total: number;
  estado: string;
  createdAt?: string;
 }

@Injectable({
  providedIn: 'root'
})
export class PedidoService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost:3000/api/pedidos';

  registrarPedido(datos: {
    cliente: DatosCliente;
    productos: {
      productoId: string;
      talla: string;
      cantidad: number;
    }[];
  }): Observable<RespuestaPedido> {
    return this.http.post<RespuestaPedido>(this.apiUrl, datos);
  }

  
obtenerPedidos(): Observable<PedidoAdmin[]> {
  return this.http.get<PedidoAdmin[]>(this.apiUrl);
}

actualizarEstado(
  id: string,
  estado: string
): Observable<{ mensaje: string; pedido: PedidoAdmin }> {
  return this.http.patch<{ mensaje: string; pedido: PedidoAdmin }>(
    `${this.apiUrl}/${id}/estado`,
    { estado }
  );
}

}
