import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FotocopiadoraService } from '../../services/fotocopiadora.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Fotocopiadora } from '../../interfaces/fotocopiadora';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
  selector: 'app-fotocopiadoras-list',
  imports: [RouterLink, Paginacion],
  templateUrl: './fotocopiadoras-list.html'
})
export class FotocopiadorasList implements OnInit {
  private readonly fotocopiadoraService = inject(FotocopiadoraService);
  private readonly notifications = inject(NotificationService);

  readonly fotocopiadoras = signal<Fotocopiadora[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal(0);
  readonly totalRegistros = signal(0);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.cargar(1);
  }

  cargar(pagina: number): void {
    this.loading.set(true);
    this.fotocopiadoraService.listarPaginado(pagina, 10).subscribe({
      next: (res) => {
        this.fotocopiadoras.set(res.items);
        this.paginaActual.set(res.paginaActual);
        this.totalPaginas.set(res.totalPaginas);
        this.totalRegistros.set(res.totalRegistros);
        this.loading.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo cargar fotocopiadoras.'));
        this.loading.set(false);
      }
    });
  }

  estadoBadgeClass(estado: string): string {
    switch (estado?.toUpperCase()) {
      case 'DISPONIBLE':
        return 'bg-success-subtle text-success';
      case 'ALQUILADO':
        return 'bg-warning-subtle text-warning';
      case 'MANTENIMIENTO':
        return 'bg-danger-subtle text-danger';
      default:
        return 'bg-secondary-subtle text-secondary';
    }
  }
}
