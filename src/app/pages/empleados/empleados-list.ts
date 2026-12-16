import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EmpleadoService } from '../../services/empleado.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Empleado } from '../../interfaces/auth';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';

@Component({
  selector: 'app-empleados-list',
  imports: [RouterLink, ConfirmModal],
  templateUrl: './empleados-list.html'
})
export class EmpleadosList implements OnInit {
  private readonly empleadoService = inject(EmpleadoService);
  private readonly notifications = inject(NotificationService);

  readonly empleados = signal<Empleado[]>([]);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly seleccionado = signal<Empleado | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.empleadoService.listar().subscribe({
      next: (data) => {
        this.empleados.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo listar empleados.'));
        this.loading.set(false);
      }
    });
  }

  solicitarEliminar(emp: Empleado): void {
    this.seleccionado.set(emp);
  }

  cancelarEliminar(): void {
    this.seleccionado.set(null);
  }

  confirmarEliminar(): void {
    const target = this.seleccionado();
    if (!target) return;

    this.deleting.set(true);
    this.empleadoService.eliminar(target.codEmpleado).subscribe({
      next: () => {
        this.deleting.set(false);
        this.seleccionado.set(null);
        this.notifications.success('El empleado ha sido eliminado correctamente.');
        this.cargar();
      },
      error: (err) => {
        this.deleting.set(false);
        this.seleccionado.set(null);
        this.notifications.error(extractApiError(err, 'No se pudo eliminar el empleado.'));
      }
    });
  }
}
