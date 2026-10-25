
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

interface RespuestaLogin {
  mensaje: string;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
private apiUrl = 'http://localhost:3000/api/auth';

  constructor(private http: HttpClient) {}

  iniciarSesion(correo: string, password: string) {
    return this.http.post<RespuestaLogin>(
      `${this.apiUrl}/login`,
      { correo, password }
    ).pipe(
      tap(respuesta => {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('tokenAdmin', respuesta.token);
        }
      })
    );
  }

  obtenerToken(): string | null {
    if (typeof sessionStorage === 'undefined') {
      return null;
    }

    return sessionStorage.getItem('tokenAdmin');
  }

  estaAutenticado(): boolean {
    return !!this.obtenerToken();
  }

  cerrarSesion(): void {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('tokenAdmin');
    }
  }
}

