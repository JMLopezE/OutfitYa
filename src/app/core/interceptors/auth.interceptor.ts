
import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const esApiPedidos =
    req.url.startsWith('http://localhost:3000/api/pedidos');

  const esSolicitudProtegida =
    req.method === 'GET' ||
    req.method === 'PATCH';

  // sessionStorage solo existe en el navegador.
  if (typeof sessionStorage === 'undefined') {
    return next(req);
  }

  const token = sessionStorage.getItem('tokenAdmin');

  if (esApiPedidos && esSolicitudProtegida && token) {
    const solicitudAutorizada = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });

    return next(solicitudAutorizada);
  }

  return next(req);
};
