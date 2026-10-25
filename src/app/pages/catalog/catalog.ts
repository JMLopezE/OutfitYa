
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductCardComponent } from '../../shared/components/product-card/product-card';
import { ProductService } from '../../core/services/product';
import { Producto } from '../../core/models/producto';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, ProductCardComponent],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css'
})
export class CatalogComponent implements OnInit {

  productos: Producto[] = [];
  categorias: string[] = [];
  categoriaSeleccionada = 'Todas';
  cargando = true;
  error = '';

  constructor(private productService: ProductService) {
    this.categorias = this.productService.obtenerCategorias();
  }

  ngOnInit(): void {
    this.productService.obtenerProductos().subscribe({
      next: (productos) => {
        this.productos = productos;
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error al cargar productos:', error);
        this.error = 'No fue posible cargar los productos.';
        this.cargando = false;
      }
    });
  }

  get productosFiltrados(): Producto[] {
    if (this.categoriaSeleccionada === 'Todas') {
      return this.productos;
    }

    return this.productos.filter(
      producto => producto.categoria === this.categoriaSeleccionada
    );
  }

  seleccionarCategoria(categoria: string): void {
    this.categoriaSeleccionada = categoria;
  }
}

