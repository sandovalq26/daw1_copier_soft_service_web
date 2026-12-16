import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProveedorService } from '../../services/proveedor.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Proveedor } from '../../interfaces/proveedor';
import { Paginacion } from '../../shared/paginacion/paginacion';

@Component({
  selector: 'app-proveedores-list',
  imports: [RouterLink, Paginacion],
  templateUrl: './proveedores-list.html'
})
export class ProveedoresList implements OnInit {
  private readonly proveedorService = inject(ProveedorService);
  private readonly notifications = inject(NotificationService);

  readonly proveedores = signal<Proveedor[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal(0);
  readonly totalRegistros = signal(0);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.cargar(1);
  }

  cargar(pagina: number): void {
    this.loading.set(true);
    this.proveedorService.listarPaginado(pagina, 10).subscribe({
      next: (res) => {
        this.proveedores.set(res.items);
        this.paginaActual.set(res.paginaActual);
        this.totalPaginas.set(res.totalPaginas);
        this.totalRegistros.set(res.totalRegistros);
        this.loading.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo cargar proveedores.'));
        this.loading.set(false);
      }
    });
  }
}
