
import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product';
import { CartService } from '../../core/services/cart';
import { Producto } from '../../core/models/producto';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css'
})
export class ProductDetailComponent implements OnInit {

  producto?: Producto;
  tallaSeleccionada = '';
  mensaje = '';
  cargando = true;

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  
ngOnInit(): void {
  this.route.paramMap.subscribe(params => {
    const id = params.get('id');

    if (!id) {
      this.producto = undefined;
      this.cargando = false;
      this.cdr.detectChanges();
      return;
    }

    this.cargando = true;
    this.mensaje = '';

    this.productService.obtenerProductoPorId(id).subscribe({
      next: (producto) => {
        this.ngZone.run(() => {

          this.producto = producto;
          this.cargando = false;

          if (!producto) {
            this.mensaje = 'No se encontró el producto.';
          }

          this.cdr.detectChanges();
        });
      },
      error: (error) => {
        this.ngZone.run(() => {
          console.error('ERROR AL CARGAR:', error);

          this.producto = undefined;
          this.cargando = false;
          this.mensaje = 'No fue posible cargar el producto.';

          this.cdr.detectChanges();
        });
      }
    });
  });
}


  seleccionarTalla(talla: string): void {
    this.tallaSeleccionada = talla;
    this.mensaje = '';
  }

  agregarAlCarrito(): void {
    if (!this.producto) {
      this.mensaje = 'No se encontró el producto.';
      return;
    }

    if (!this.tallaSeleccionada) {
      this.mensaje = 'Por favor, selecciona una talla.';
      return;
    }

    this.cartService.agregar(
      this.producto,
      this.tallaSeleccionada
    );

    this.mensaje = '¡Prenda agregada al carrito correctamente!';
  }
}


