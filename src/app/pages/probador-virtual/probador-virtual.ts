
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  PLATFORM_ID,
  Injector,
  inject, 
  afterNextRender
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import * as THREE from 'three';

import { OrbitControls } from
  'three/addons/controls/OrbitControls.js';

import { Producto } from
  '../../core/models/producto';

import { ProductService } from
  '../../core/services/product';
  

type Modelo = 'femenino' | 'masculino';
type Prenda = 'camiseta' | 'chaqueta';

@Component({
  selector: 'app-probador-virtual',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './probador-virtual.html',
  styleUrl: './probador-virtual.css',
  host: {
        ngSkipHydration: 'true'
}
})
export class ProbadorVirtualComponent
  implements OnInit, AfterViewInit, OnDestroy {

  @ViewChild('visor3d')
  visor3d!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);
  private injector = inject(Injector);

  private renderer?: THREE.WebGLRenderer;
  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private controls?: OrbitControls;

  private avatar = new THREE.Group();
  private animationId = 0;
  private resizeObserver?: ResizeObserver;

  // Controles del probador
  modelo: Modelo = 'femenino';
  prenda: Prenda = 'camiseta';
  colorPrenda = '#466D9D';
  colorPantalon = '#34465d';

  mensaje = '';

  // Productos del catálogo
  productos: Producto[] = [];
  productoSeleccionado: Producto | null = null;

  cargandoProductos = true;
  errorProductos = '';

  constructor(
    private productService: ProductService
  ) {}

  // Cargar productos desde el backend
  ngOnInit(): void {
    this.cargarProductos();
  }

  
cargarProductos(): void {
  this.cargandoProductos = true;
  this.errorProductos = '';

  this.productService.obtenerProductos().subscribe({
    next: (productos: Producto[]) => {
      this.productos = productos;
      this.cargandoProductos = false;

      if (productos.length > 0) {
        this.productoSeleccionado = productos[0];
        this.mensaje = 'Producto cargado correctamente.';
      } else {
        this.productoSeleccionado = null;
        this.mensaje = 'No hay productos disponibles en el catálogo.';
      }

      // No reconstruir el avatar automáticamente aquí.
    },

    error: (error: unknown) => {
      console.error('Error al cargar los productos:', error);

      this.cargandoProductos = false;
      this.errorProductos =
        'No fue posible cargar los productos. Verifica que el servidor esté funcionando.';

      this.mensaje = this.errorProductos;
    }
  });
}


  // Inicializar el visor cuando Angular termine de cargar la vista
  
ngAfterViewInit(): void {
  afterNextRender(() => {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      this.iniciarEscena();
      this.crearAvatar();
      this.animar();

      this.resizeObserver = new ResizeObserver(() => {
        this.redimensionarVisor();
      });

      this.resizeObserver.observe(
        this.visor3d.nativeElement
      );

      this.redimensionarVisor();

      console.log(
        'Visor inicializado:',
        this.visor3d.nativeElement.querySelector('canvas')
      );
    } catch (error) {
      console.error(
        'Error al iniciar el visor 3D:',
        error
      );

      this.mensaje =
        'No se pudo iniciar el visor 3D. Comprueba la compatibilidad del navegador.';
    }
  }, { injector: this.injector });
}


  // Crear la escena 3D
  private iniciarEscena(): void {
    const contenedor = this.visor3d.nativeElement;

    this.scene = new THREE.Scene();

    this.scene.background = new THREE.Color('#edf1f6');

    this.camera = new THREE.PerspectiveCamera(
      35,
      (contenedor.clientWidth || 1) /
        (contenedor.clientHeight || 1),
      0.1,
      100
    );

    this.camera.position.set(0, 1.3, 6);
    this.camera.lookAt(0, 1.1, 0);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false
    });

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 2)
    );

    this.renderer.setSize(
      contenedor.clientWidth || 1,
      contenedor.clientHeight || 1
    );

    this.renderer.outputColorSpace =
      THREE.SRGBColorSpace;

    contenedor.appendChild(
      this.renderer.domElement
    );

    this.controls = new OrbitControls(
      this.camera,
      this.renderer.domElement
    );

    this.controls.target.set(0, 1.05, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 8;
    this.controls.maxPolarAngle = Math.PI / 1.8;

    // Iluminación ambiental
    const luzAmbiente = new THREE.HemisphereLight(
      0xffffff,
      0x8793a5,
      2.2
    );

    this.scene.add(luzAmbiente);

    // Luz principal
    const luzPrincipal = new THREE.DirectionalLight(
      0xffffff,
      3
    );

    luzPrincipal.position.set(3, 5, 4);
    this.scene.add(luzPrincipal);

    // Suelo
    const suelo = new THREE.Mesh(
      new THREE.CircleGeometry(4, 64),
      new THREE.MeshStandardMaterial({
        color: '#dce3ec',
        roughness: 0.9
      })
    );

    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = -0.04;

    this.scene.add(suelo);

    this.renderer.render(
      this.scene,
      this.camera
    );
  }

  // Crear el avatar con figuras geométricas
  private crearAvatar(): void {
    if (!this.scene) {
      return;
    }

    this.scene.remove(this.avatar);

    // Liberar los recursos del avatar anterior
    this.avatar.traverse(objeto => {
      if (objeto instanceof THREE.Mesh) {
        objeto.geometry.dispose();

        const materiales = Array.isArray(objeto.material)
          ? objeto.material
          : [objeto.material];

        materiales.forEach(material => {
          material.dispose();
        });
      }
    });

    this.avatar = new THREE.Group();

    const piel = new THREE.MeshStandardMaterial({
      color: '#d5a17f',
      roughness: 0.8
    });

    const colorElegido = this.colorPrenda;

    const tela = new THREE.MeshStandardMaterial({
      color: colorElegido,
      roughness: 0.8
    });

    const pantalon = new THREE.MeshStandardMaterial({
        color: this.colorPantalon,
        roughness: 0.9
    });

    // Función para crear partes del cuerpo
    const crearElipsoide = (
      material: THREE.Material,
      posicion: [number, number, number],
      escala: [number, number, number]
    ): THREE.Mesh => {

      const pieza = new THREE.Mesh(
        new THREE.SphereGeometry(1, 32, 24),
        material
      );

      pieza.position.set(
        posicion[0],
        posicion[1],
        posicion[2]
      );

      pieza.scale.set(
        escala[0],
        escala[1],
        escala[2]
      );

      pieza.castShadow = true;

      this.avatar.add(pieza);

      return pieza;
    };

    // Cabeza y cuello
    crearElipsoide(
      piel,
      [0, 2.12, 0],
      [0.23, 0.29, 0.22]
    );

    crearElipsoide(
      piel,
      [0, 1.79, 0],
      [0.1, 0.14, 0.1]
    );

    // Torso
    const anchoTorso =
      this.modelo === 'femenino' ? 0.38 : 0.43;

    crearElipsoide(
      tela,
      [0, 1.43, 0],
      [anchoTorso, 0.48, 0.24]
    );

    // Caderas
    crearElipsoide(
      pantalon,
      [0, 0.91, 0],
      [
        this.modelo === 'femenino' ? 0.34 : 0.37,
        0.24,
        0.23
      ]
    );

    // Piernas, zapatos, brazos y manos
    for (const lado of [-1, 1]) {

      // Piernas
      crearElipsoide(
        pantalon,
        [lado * 0.17, 0.48, 0],
        [0.14, 0.43, 0.16]
      );

      // Zapatos
      crearElipsoide(
        pantalon,
        [lado * 0.17, 0.055, 0.05],
        [0.14, 0.08, 0.25]
      );

      // Brazos
      crearElipsoide(
        tela,
        [lado * 0.43, 1.49, 0],
        [0.13, 0.34, 0.14]
      );

      // Antebrazos
      crearElipsoide(
        piel,
        [lado * 0.49, 1.08, 0],
        [0.095, 0.22, 0.1]
      );

      // Manos
      crearElipsoide(
        piel,
        [lado * 0.49, 0.84, 0],
        [0.09, 0.11, 0.09]
      );
    }

    // Representación sencilla de una chaqueta
    if (
      this.prenda === 'chaqueta' ||
      this.productoSeleccionado?.categoria
        .toLowerCase()
        .includes('chaqueta')
    ) {
      const materialChaqueta =
        new THREE.MeshStandardMaterial({
          color: this.colorPrenda,
          roughness: 0.75
        });

      crearElipsoide(
        materialChaqueta,
        [0, 1.43, -0.015],
        [anchoTorso * 1.04, 0.49, 0.25]
      );
    }

    this.avatar.visible = true;
    this.scene.add(this.avatar);

    
console.log('Posición cámara:', this.camera?.position);
console.log('Posición avatar:', this.avatar.position);
console.log('Escena activa:', this.scene.children.length);


    console.log(
        'Avatar agregado:',
        this.avatar.visible,
        this.avatar.children.length,
        this.scene.children.includes(this.avatar)
     );

    // Enfocar el modelo en el visor
    if (this.camera && this.controls) {
      this.controls.target.set(0, 1.05, 0);
      this.controls.update();
    }

    console.log(
      'Avatar creado. Partes:',
      this.avatar.children.length
    );
  }

  // Cambiar entre modelo femenino y masculino
  cambiarModelo(modelo: Modelo): void {
    this.modelo = modelo;
    this.crearAvatar();

    this.mensaje =
      `Modelo ${modelo} seleccionado.`;
  }

  // Cambiar tipo de prenda
  cambiarPrenda(prenda: Prenda): void {
    this.prenda = prenda;
    this.crearAvatar();

    this.mensaje =
      `Prenda ${prenda} seleccionada.`;
  }

  // Cambiar color de la prenda
  cambiarColor(color: string): void {
    this.colorPrenda = color;
    this.crearAvatar();

    this.mensaje = 'Color actualizado.';
  }

  cambiarColorPantalon(color: string): void {
        this.colorPantalon = color;
        this.crearAvatar();
        this.mensaje = 'Color del pantalón actualizado.';
}

  // Seleccionar producto real del catálogo
  seleccionarProducto(id: string): void {
    this.productoSeleccionado =
      this.productos.find(
        producto => producto.id === id
      ) ?? null;

    if (this.productoSeleccionado) {
      const categoria =
        this.productoSeleccionado.categoria.toLowerCase();

      if (categoria.includes('chaqueta')) {
        this.prenda = 'chaqueta';
      } else {
        this.prenda = 'camiseta';
      }

      this.crearAvatar();

      this.mensaje =
        `${this.productoSeleccionado.nombre} seleccionado.`;
    }
  }

  // Color sugerido según la categoría
  colorPorCategoria(categoria: string): string {
    const nombre = categoria.toLowerCase();

    if (nombre.includes('chaqueta')) {
      return '#26384e';
    }

    if (nombre.includes('pantalón')) {
      return '#34465d';
    }

    if (nombre.includes('vestido')) {
      return '#9b657f';
    }

    if (nombre.includes('blusa')) {
      return '#b7a3c9';
    }

    return this.colorPrenda;
  }

  // Obtener la imagen del producto para mostrarla en HTML
  obtenerImagen(imagen: string): string {
    return imagen || '';
  }

  // Restablecer cámara y controles
  restablecerVista(): void {
    if (!this.camera || !this.controls) {
      return;
    }

    this.camera.position.set(0, 1.3, 6);
    this.controls.target.set(0, 1.05, 0);

    this.controls.update();

    this.mensaje = 'Vista restablecida.';
  }

  // Ajustar el visor cuando cambia su tamaño
  private redimensionarVisor(): void {
    if (
      !this.camera ||
      !this.renderer ||
      !this.visor3d
    ) {
      return;
    }

    const contenedor =
      this.visor3d.nativeElement;

    const ancho = contenedor.clientWidth;
    const alto = contenedor.clientHeight;

    if (ancho === 0 || alto === 0) {
      return;
    }

    this.camera.aspect = ancho / alto;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(ancho, alto);
  }

  // Animación del visor
  
 
private animar = (): void => {
  if (!this.renderer || !this.scene || !this.camera) {
    return;
  }

  this.renderer.setAnimationLoop(() => {
    if (!this.renderer || !this.scene || !this.camera) {
      return;
    }

    this.controls?.update();
    this.renderer.render(this.scene, this.camera);
  });
};


  // Liberar recursos al salir de la página
  ngOnDestroy(): void {
    if (
      isPlatformBrowser(this.platformId) &&
      typeof window !== 'undefined'
    ) {
      
    }

    this.resizeObserver?.disconnect();
    this.controls?.dispose();

    this.scene?.remove(this.avatar);

    this.avatar.traverse(objeto => {
      if (objeto instanceof THREE.Mesh) {
        objeto.geometry.dispose();

        const materiales = Array.isArray(objeto.material)
          ? objeto.material
          : [objeto.material];

        materiales.forEach(material => {
          material.dispose();
        });
      }
    });

    this.renderer?.setAnimationLoop(null);
    this.renderer?.domElement.remove();
  }
}
