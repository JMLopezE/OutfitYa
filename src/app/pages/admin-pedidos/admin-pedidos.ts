
import {
  Component,
  OnInit,
  inject,
  PLATFORM_ID,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  PedidoAdminService,
  Pedido
} from '../../core/services/pedido-admin';

@Component({
  selector: 'app-admin-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-pedidos.html',
  styleUrl: './admin-pedidos.css'
})
export class AdminPedidosComponent implements OnInit {

  private pedidoService = inject(PedidoAdminService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);

  pedidos: Pedido[] = [];
  cargando = true;
  error = '';

  ngOnInit(): void {
    // Evita consultar pedidos durante la renderización del servidor.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.cargando = true;
    this.error = '';

    this.pedidoService.obtenerPedidos().subscribe({
      next: (pedidos) => {
        this.pedidos = pedidos;
        this.cargando = false;
        this.error = '';

        // Actualiza la vista con los pedidos recibidos.
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error al consultar pedidos:', error);

        this.error =
          error.error?.mensaje ||
          'No fue posible cargar los pedidos. Intenta nuevamente.';

        this.cargando = false;

        // Actualiza la vista para mostrar el error.
        this.cdr.detectChanges();
      }
    });
  }

  cambiarEstado(pedido: Pedido, nuevoEstado: string): void {
    if (pedido.estado === nuevoEstado) {
      return;
    }

    const estadoAnterior = pedido.estado;
    this.error = '';

    this.pedidoService.actualizarEstado(
      pedido._id,
      nuevoEstado
    ).subscribe({
      next: (respuesta) => {
        pedido.estado = respuesta.pedido.estado;
        this.cdr.detectChanges();
      },

      error: (error) => {
        console.error('Error al actualizar el estado:', error);

        pedido.estado = estadoAnterior;

        this.error =
          error.error?.mensaje ||
          'No fue posible actualizar el estado del pedido.';

        this.cdr.detectChanges();
      }
    });
  }

  trackPedido(index: number, pedido: Pedido): string {
    return pedido._id;
  }
}


