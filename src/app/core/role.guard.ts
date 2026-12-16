import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth.service';
import { RolSistema } from '../interfaces/auth';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.rol()) {
    authService.logout(false);
    return router.createUrlTree(['/login']);
  }

  const allowedRoles = (route.data?.['roles'] as RolSistema[] | undefined) ?? [];
  if (allowedRoles.length === 0 || authService.tieneRol(...allowedRoles)) {
    return true;
  }

  const destino = authService.rutaInicioPorRol();
  if (state.url === destino) {
    authService.logout(false);
    return router.createUrlTree(['/login']);
  }
  return router.createUrlTree([destino]);
};
