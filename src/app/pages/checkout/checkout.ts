import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart';
import { PedidoService, DatosCliente } from '../../core/services/pedido';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css'
})
export class CheckoutComponent {
  cartService = inject(CartService);
  private pedidoService = inject(PedidoService);

  cliente: DatosCliente = {
    nombre: '',
    correo: '',
    telefono: '',
    direccion: ''
  };

  enviando = false;
  error = '';
  confirmacion = '';
  numeroPedido = '';

  finalizarCompra(): void {
    this.error = '';
    this.confirmacion = '';

    const carrito = this.cartService.carrito();

    if (carrito.length === 0) {
      this.error = 'Tu carrito está vacío.';
      return;
    }

    this.enviando = true;

    const solicitud = {
      cliente: { ...this.cliente },
      productos: carrito.map(item => ({
        productoId: String(item.producto.id),
        talla: item.talla,
        cantidad: item.cantidad
      }))
    };

    this.pedidoService.registrarPedido(solicitud).subscribe({
      next: respuesta => {
        this.numeroPedido = respuesta.pedido._id;
        this.confirmacion = respuesta.mensaje;
        this.cartService.vaciar();
        this.enviando = false;
      },
      error: error => {
        console.error('Error al registrar el pedido:', error);
        this.error =
          error.error?.mensaje ||
          'No fue posible registrar el pedido. Intenta nuevamente.';
        this.enviando = false;
      }
    });
  }
}
