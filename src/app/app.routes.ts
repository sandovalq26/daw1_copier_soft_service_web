import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { roleGuard } from './core/role.guard';
import { Layout } from './shared/layout/layout';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
    data: { title: 'Iniciar Sesión' }
  },
  {
    path: '',
    component: Layout,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Dashboard' },
        loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.Dashboard)
      },
      {
        path: 'empleados',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Empleados' },
        loadComponent: () => import('./pages/empleados/empleados-list').then((m) => m.EmpleadosList)
      },
      {
        path: 'empleados/nuevo',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Nuevo Empleado' },
        loadComponent: () => import('./pages/empleados/empleado-form').then((m) => m.EmpleadoForm)
      },
      {
        path: 'empleados/editar/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Editar Empleado' },
        loadComponent: () => import('./pages/empleados/empleado-form').then((m) => m.EmpleadoForm)
      },
      {
        path: 'clientes',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Clientes' },
        loadComponent: () => import('./pages/clientes/clientes-list').then((m) => m.ClientesList)
      },
      {
        path: 'clientes/nuevo',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Nuevo Cliente' },
        loadComponent: () => import('./pages/clientes/cliente-form').then((m) => m.ClienteForm)
      },
      {
        path: 'clientes/editar/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Editar Cliente' },
        loadComponent: () => import('./pages/clientes/cliente-form').then((m) => m.ClienteForm)
      },
      {
        path: 'proveedores',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR'], title: 'Proveedores' },
        loadComponent: () => import('./pages/proveedores/proveedores-list').then((m) => m.ProveedoresList)
      },
      {
        path: 'proveedores/nuevo',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR'], title: 'Nuevo Proveedor' },
        loadComponent: () => import('./pages/proveedores/proveedor-form').then((m) => m.ProveedorForm)
      },
      {
        path: 'proveedores/editar/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR'], title: 'Editar Proveedor' },
        loadComponent: () => import('./pages/proveedores/proveedor-form').then((m) => m.ProveedorForm)
      },
      {
        path: 'fotocopiadoras',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR'], title: 'Fotocopiadoras' },
        loadComponent: () => import('./pages/fotocopiadoras/fotocopiadoras-list').then((m) => m.FotocopiadorasList)
      },
      {
        path: 'fotocopiadoras/nuevo',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR'], title: 'Nueva Fotocopiadora' },
        loadComponent: () => import('./pages/fotocopiadoras/fotocopiadora-form').then((m) => m.FotocopiadoraForm)
      },
      {
        path: 'fotocopiadoras/editar/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR'], title: 'Editar Fotocopiadora' },
        loadComponent: () => import('./pages/fotocopiadoras/fotocopiadora-form').then((m) => m.FotocopiadoraForm)
      },
      {
        path: 'alquileres',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA', 'TECNICO'], title: 'Alquileres' },
        loadComponent: () => import('./pages/alquileres/alquileres-list').then((m) => m.AlquileresList)
      },
      {
        path: 'alquileres/nuevo',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Nuevo Alquiler' },
        loadComponent: () => import('./pages/alquileres/alquiler-form').then((m) => m.AlquilerForm)
      },
      {
        path: 'alquileres/editar/:id',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Editar Alquiler' },
        loadComponent: () => import('./pages/alquileres/alquiler-form').then((m) => m.AlquilerForm)
      },
      {
        path: 'pagos',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Pagos' },
        loadComponent: () => import('./pages/pagos/pagos-list').then((m) => m.PagosList)
      },
      {
        path: 'pagos/nuevo',
        canActivate: [roleGuard],
        data: { roles: ['ADMINISTRADOR', 'RECEPCIONISTA'], title: 'Registrar Pago' },
        loadComponent: () => import('./pages/pagos/pago-form').then((m) => m.PagoForm)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
