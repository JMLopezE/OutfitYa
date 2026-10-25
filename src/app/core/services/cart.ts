
import { Injectable, signal, computed } from '@angular/core';
import { Producto } from '../models/producto';

export interface ItemCarrito {
  producto: Producto;
  talla: string;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {

  private itemsSignal = signal<ItemCarrito[]>([]);

  carrito = this.itemsSignal.asReadonly();

  cantidad = computed(() =>
    this.itemsSignal().reduce(
      (suma, item) => suma + item.cantidad,
      0
    )
  );

  total = computed(() =>
    this.itemsSignal().reduce(
      (suma, item) => suma + item.producto.precio * item.cantidad,
      0
    )
  );

  agregar(producto: Producto, talla: string): void {
    this.itemsSignal.update(items => {
      const existente = items.find(
        item =>
          String(item.producto.id) === String(producto.id) &&
          item.talla === talla
      );

      if (existente) {
        return items.map(item =>
          String(item.producto.id) === String(producto.id) &&
          item.talla === talla
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }

      return [...items, { producto, talla, cantidad: 1 }];
    });
  }

  cambiarCantidad(id: string, talla: string, cantidad: number): void {
    if (cantidad < 1) {
      this.eliminar(id, talla);
      return;
    }

    this.itemsSignal.update(items =>
      items.map(item =>
        String(item.producto.id) === id && item.talla === talla
          ? { ...item, cantidad }
          : item
      )
    );
  }

  eliminar(id: string, talla: string): void {
    this.itemsSignal.update(items =>
      items.filter(
        item =>
          !(String(item.producto.id) === id && item.talla === talla)
      )
    );
  }

  vaciar(): void {
    this.itemsSignal.set([]);
  }
}

