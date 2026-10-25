
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product';
import { Producto } from '../../../core/models/producto';


@Component({
  selector: 'app-clara',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './clara.html',
  styleUrl: './clara.css'
})
export class ClaraComponent implements OnInit {

  mensajeUsuario = '';
  chatAbierto = false;

  productos: Producto[] = [];
  productosCargados = false;

  mensajes: {
  autor: string;
  texto: string;
  productos?: Producto[];
}[] = [
  {
    autor: 'clara',
    texto: '¡Hola! Soy Clara, tu asesora virtual de OutfitYa. 👗 ¿En qué puedo ayudarte hoy?'
  }
];

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.cargarProductos();
  }

  cargarProductos(): void {
  this.productService.obtenerProductos().subscribe({
    next: (productos) => {
      this.productos = productos;
      this.productosCargados = true;
      console.log('Productos cargados para Clara:', productos);
    },
    error: (error) => {
      console.error('Error al cargar productos para Clara:', error);
      this.productosCargados = false;
    }
  });
}

buscarProductos(pregunta: string): Producto[] {
  const texto = pregunta
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const categorias = [
    'blusa',
    'pantalon',
    'chaqueta',
    'vestido'
  ];

  const categoriaBuscada = categorias.find(categoria =>
    texto.includes(categoria)
  );

  if (!categoriaBuscada) {
    return [];
  }

  return this.productos.filter(producto => {
    const categoria = producto.categoria
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');

    return categoria.includes(categoriaBuscada);
  });
}

  alternarChat(): void {
  this.chatAbierto = !this.chatAbierto;
}

  enviarMensaje(): void {
    const texto = this.mensajeUsuario.trim();

    if (!texto) {
      return;
    }

    this.mensajes.push({
      autor: 'usuario',
      texto: texto
    });

    this.mensajeUsuario = '';

    const pregunta = texto.toLowerCase();
    const productosEncontrados = this.buscarProductos(texto);

if (
  pregunta.includes('blusa') ||
  pregunta.includes('pantalon') ||
  pregunta.includes('pantalón') ||
  pregunta.includes('chaqueta') ||
  pregunta.includes('vestido')
) {
  if (!this.productosCargados) {
    this.mensajes.push({
      autor: 'clara',
      texto: 'Estoy consultando nuestro catálogo. Intenta nuevamente en un momento.'
    });
    return;
  }

  if (productosEncontrados.length > 0) {
  const recomendaciones = productosEncontrados.slice(0, 3);

  this.mensajes.push({
    autor: 'clara',
    texto: '¡Mira estas opciones de nuestro catálogo! 👗',
    productos: recomendaciones
  });
} else {
  this.mensajes.push({
    autor: 'clara',
    texto: 'Por ahora no encontré prendas de esa categoría. ¿Quieres consultar otra?'
  });
}

  return;
}
    let respuesta = '';

    if (pregunta.includes('talla')) {
      respuesta = '¡Te ayudo con tu talla! Puedes consultar la guía de medidas y utilizar nuestro probador virtual 3D para explorar cómo te queda cada prenda.';
    } else if (
      pregunta.includes('pantalon') ||
      pregunta.includes('pantalón') ||
      pregunta.includes('blusa') ||
      pregunta.includes('vestido') ||
      pregunta.includes('ropa')
    ) {
      respuesta = '¡Me encanta ayudarte a elegir tu estilo! 💙 Cuéntame qué tipo de prenda buscas y qué colores te gustan.';
    } else if (
      pregunta.includes('probador') ||
      pregunta.includes('avatar') ||
      pregunta.includes('3d')
    ) {
      respuesta = 'Puedes visitar nuestro probador virtual 3D para explorar las prendas en el avatar. ¡Vamos a encontrar tu estilo!';
    } else if (
      pregunta.includes('hola') ||
      pregunta.includes('buenos días') ||
      pregunta.includes('buenas')
    ) {
      respuesta = '¡Hola! 😊 Bienvenido a OutfitYa. Estoy aquí para ayudarte a encontrar prendas que combinen contigo.';
    } else if (
      pregunta.includes('gracias')
    ) {
      respuesta = '¡Con mucho gusto! 💙 En OutfitYa estamos para ayudarte.';
    } else {
      respuesta = '¡Claro que sí! Puedo orientarte sobre prendas, colores, tallas y el probador virtual. ¿Qué te gustaría consultar?';
    }

    this.mensajes.push({
      autor: 'clara',
      texto: respuesta
    });
  }
}
