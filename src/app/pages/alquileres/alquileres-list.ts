import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AlquilerService } from '../../services/alquiler.service';
import { FotocopiadoraService } from '../../services/fotocopiadora.service';
import { CsvExportService } from '../../services/csv-export.service';
import { AuthService } from '../../core/auth.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Alquiler } from '../../interfaces/alquiler';
import { Fotocopiadora } from '../../interfaces/fotocopiadora';
import { Paginacion } from '../../shared/paginacion/paginacion';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';

@Component({
  selector: 'app-alquileres-list',
  imports: [RouterLink, DecimalPipe, Paginacion, ConfirmModal],
  templateUrl: './alquileres-list.html'
})
export class AlquileresList implements OnInit {
  private readonly alquilerService = inject(AlquilerService);
  private readonly fotocopiadoraService = inject(FotocopiadoraService);
  private readonly csvExport = inject(CsvExportService);
  private readonly notifications = inject(NotificationService);
  readonly auth = inject(AuthService);

  readonly alquileres = signal<Alquiler[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal(0);
  readonly totalRegistros = signal(0);
  readonly loading = signal(true);
  readonly exporting = signal(false);

  readonly modalCodigo = signal<string | null>(null);
  readonly modalLoading = signal(false);
  readonly modalFotos = signal<Fotocopiadora[]>([]);

  readonly seleccionado = signal<Alquiler | null>(null);
  readonly deleting = signal(false);

  ngOnInit(): void {
    this.cargar(1);
  }

  cargar(pagina: number): void {
    this.loading.set(true);
    this.alquilerService.listarPaginado(pagina, 10).subscribe({
      next: (res) => {
        this.alquileres.set(res.items);
        this.paginaActual.set(res.paginaActual);
        this.totalPaginas.set(res.totalPaginas);
        this.totalRegistros.set(res.totalRegistros);
        this.loading.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo cargar alquileres.'));
        this.loading.set(false);
      }
    });
  }

  descargarReporte(): void {
    this.exporting.set(true);
    this.alquilerService.listarPaginado(1, 1000).subscribe({
      next: (res) => {
        this.csvExport.exportarAlquileres(res.items);
        this.exporting.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo exportar el reporte de alquileres.'));
        this.exporting.set(false);
      }
    });
  }

  abrirModalFotos(codAlquiler: string): void {
    this.modalCodigo.set(codAlquiler);
    this.modalFotos.set([]);
    this.modalLoading.set(true);

    this.fotocopiadoraService.listarPorAlquiler(codAlquiler).subscribe({
      next: (fotos) => {
        this.modalFotos.set(fotos);
        this.modalLoading.set(false);
      },
      error: (err) => {
        this.modalLoading.set(false);
        this.notifications.error(extractApiError(err, 'No se pudieron cargar las fotocopiadoras asignadas.'));
      }
    });
  }

  cerrarModalFotos(): void {
    this.modalCodigo.set(null);
    this.modalFotos.set([]);
  }

  esFinalizado(item: Alquiler): boolean {
    return item.estado?.toUpperCase() === 'FINALIZADO';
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

  solicitarEliminar(item: Alquiler): void {
    this.seleccionado.set(item);
  }

  cancelarEliminar(): void {
    this.seleccionado.set(null);
  }

  confirmarEliminar(): void {
    const target = this.seleccionado();
    if (!target) return;

    this.deleting.set(true);
    this.alquilerService.eliminar(target.codAlquiler).subscribe({
      next: () => {
        this.deleting.set(false);
        this.seleccionado.set(null);
        this.notifications.success('El alquiler ha sido eliminado y los equipos fueron liberados.');
        this.cargar(this.paginaActual());
      },
      error: (err) => {
        this.deleting.set(false);
        this.seleccionado.set(null);
        this.notifications.error(extractApiError(err, 'No se pudo eliminar el alquiler.'));
      }
    });
  }
}
