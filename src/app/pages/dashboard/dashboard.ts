import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardResumen } from '../../interfaces/pago';
import { extractApiError } from '../../core/http-error.util';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DecimalPipe],
  templateUrl: './dashboard.html'
})
export class Dashboard implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly resumen = signal<DashboardResumen>({
    totalEmpleados: 0,
    totalClientes: 0,
    totalFotocopiadoras: 0,
    alquileresActivos: 0,
    ultimosAlquileres: [],
    ultimosPagos: []
  });

  readonly fechaHoy = new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  }).format(new Date());

  ngOnInit(): void {
    this.dashboardService.obtenerResumen().subscribe({
      next: (data) => {
        this.resumen.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudo cargar el resumen del dashboard.'));
        this.loading.set(false);
      }
    });
  }

  estadoBadgeClass(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'FINALIZADO':
        return 'bg-success-subtle text-success';
      case 'EN EJECUCION':
        return 'bg-secondary-subtle text-secondary';
      default:
        return 'bg-primary-subtle text-primary';
    }
  }
}
