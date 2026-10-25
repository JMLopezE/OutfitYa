
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-login-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login-admin.html',
  styleUrl: './login-admin.css'
})
export class LoginAdminComponent {
  correo = '';
  password = '';
  mensajeError = '';
  cargando = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  iniciarSesion(): void {
    this.mensajeError = '';

    if (!this.correo.trim() || !this.password) {
      this.mensajeError = 'Ingresa tu correo y contraseña.';
      return;
    }

    this.cargando = true;

    this.authService.iniciarSesion(
      this.correo.trim(),
      this.password
    ).subscribe({
      next: () => {
        this.cargando = false;
        this.router.navigate(['/admin-pedidos']);
      },
      error: (error) => {
        this.cargando = false;
        this.mensajeError =
          error.error?.mensaje ||
          'No fue posible iniciar sesión. Verifica el backend.';
      }
    });
  }
}
