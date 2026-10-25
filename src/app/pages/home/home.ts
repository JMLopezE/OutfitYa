
import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductCardComponent } from '../../shared/components/product-card/product-card';
import { ProductService } from '../../core/services/product';
import { Producto } from '../../core/models/producto';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  templateUrl: './home.html',
  styleUrl: './home.css'
})
export class HomeComponent implements OnInit {

  productos: Producto[] = [];
  cargando = true;
  error = '';

  constructor(
  private productService: ProductService,
  private cdr: ChangeDetectorRef,
  private ngZone: NgZone
) {}

  ngOnInit(): void {
  this.productService.obtenerProductos().subscribe({
    next: (productos) => {
      this.ngZone.run(() => {
        
        this.productos = productos.slice(0, 4);
        this.cargando = false;

        this.cdr.detectChanges();
      });
    },
    error: (err) => {
      this.ngZone.run(() => {
        console.error('Error al cargar los productos:', err);

        this.error = 'No fue posible cargar los productos. Intenta nuevamente.';
        this.cargando = false;

        this.cdr.detectChanges();
      });
    }
  });
}
}

