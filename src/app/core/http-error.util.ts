import { HttpErrorResponse } from '@angular/common/http';

export function extractApiError(err: unknown, fallback = 'Ocurrió un error inesperado.'): string {
  if (err instanceof HttpErrorResponse) {
    const body = err.error;
    if (body && typeof body === 'object') {
      if (typeof body.mensaje === 'string' && body.mensaje.trim()) {
        return body.mensaje;
      }
      if (typeof body.message === 'string' && body.message.trim()) {
        return body.message;
      }
    }
    if (typeof body === 'string' && body.trim()) {
      return body;
    }
    if (err.status === 0) {
      return 'No se pudo conectar con el servidor API (verifica que el backend esté en ejecución).';
    }
    if (err.status === 401) {
      return 'Credenciales inválidas o sesión expirada.';
    }
    if (err.status === 403) {
      return 'No tienes permisos para realizar esta acción.';
    }
  }
  return fallback;
}
