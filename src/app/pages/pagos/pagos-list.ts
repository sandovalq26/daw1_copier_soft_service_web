import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PagoService } from '../../services/pago.service';
import { CsvExportService } from '../../services/csv-export.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Pago } from '../../interfaces/pago';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
  selector: 'app-pagos-list',
  imports: [RouterLink, DecimalPipe, Paginacion],
  templateUrl: './pagos-list.html'
})
export class PagosList implements OnInit {
  private readonly pagoService = inject(PagoService);
  private readonly csvExport = inject(CsvExportService);
  private readonly notifications = inject(NotificationService);

  readonly pagos = signal<Pago[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal(0);
  readonly totalRegistros = signal(0);
  readonly loading = signal(true);
  readonly exporting = signal(false);

  ngOnInit(): void {
    this.cargar(1);
  }

  cargar(pagina: number): void {
    this.loading.set(true);
    this.pagoService.listarPaginado(pagina, 10).subscribe({
      next: (res) => {
        this.pagos.set(res.items);
        this.paginaActual.set(res.paginaActual);
        this.totalPaginas.set(res.totalPaginas);
        this.totalRegistros.set(res.totalRegistros);
        this.loading.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo cargar pagos.'));
        this.loading.set(false);
      }
    });
  }

  descargarReporte(): void {
    this.exporting.set(true);
    this.pagoService.listarPaginado(1, 1000).subscribe({
      next: (res) => {
        this.csvExport.exportarPagos(res.items);
        this.exporting.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo exportar el reporte de pagos.'));
        this.exporting.set(false);
      }
    });
  }

  medioIconClass(pago: Pago): string {
    const nombre = (pago.medioPago?.nombre ?? pago.codMedioPago ?? '').toUpperCase();
    if (nombre.includes('YAPE')) return 'bi-phone text-primary';
    if (nombre.includes('PLIN')) return 'bi-phone text-info';
    if (nombre.includes('TRANSFER') || nombre.includes('DEPOSITO')) return 'bi-bank text-info';
    return 'bi-cash-coin text-success';
  }
}
