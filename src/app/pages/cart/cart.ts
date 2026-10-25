import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.css'
})
export class CartComponent {
  constructor(public cartService: CartService) {}

  cambiarCantidad(id: string, talla: string, cantidad: number): void {
    this.cartService.cambiarCantidad(id, talla, cantidad);
  }

  eliminar(id: string, talla: string): void {
    this.cartService.eliminar(id, talla);
  }

  vaciarCarrito(): void {
    this.cartService.vaciar();
  }
}
