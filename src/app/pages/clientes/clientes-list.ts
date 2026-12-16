import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ClienteService } from '../../services/cliente.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Cliente } from '../../interfaces/cliente';
import { Paginacion } from '../../shared/paginacion/paginacion';
import { ConfirmModal } from '../../shared/confirm-modal/confirm-modal';

@Component({
  selector: 'app-clientes-list',
  imports: [RouterLink, Paginacion, ConfirmModal],
  templateUrl: './clientes-list.html'
})
export class ClientesList implements OnInit {
  private readonly clienteService = inject(ClienteService);
  private readonly notifications = inject(NotificationService);

  readonly clientes = signal<Cliente[]>([]);
  readonly paginaActual = signal(1);
  readonly totalPaginas = signal(0);
  readonly totalRegistros = signal(0);
  readonly loading = signal(true);
  readonly deleting = signal(false);
  readonly seleccionado = signal<Cliente | null>(null);

  ngOnInit(): void {
    this.cargar(1);
  }

  cargar(pagina: number): void {
    this.loading.set(true);
    this.clienteService.listarPaginado(pagina, 10).subscribe({
      next: (res) => {
        this.clientes.set(res.items);
        this.paginaActual.set(res.paginaActual);
        this.totalPaginas.set(res.totalPaginas);
        this.totalRegistros.set(res.totalRegistros);
        this.loading.set(false);
      },
      error: (err) => {
        this.notifications.error(extractApiError(err, 'No se pudo cargar clientes.'));
        this.loading.set(false);
      }
    });
  }

  solicitarEliminar(cli: Cliente): void {
    this.seleccionado.set(cli);
  }

  cancelarEliminar(): void {
    this.seleccionado.set(null);
  }

  confirmarEliminar(): void {
    const target = this.seleccionado();
    if (!target) return;

    this.deleting.set(true);
    this.clienteService.eliminar(target.codCliente).subscribe({
      next: () => {
        this.deleting.set(false);
        this.seleccionado.set(null);
        this.notifications.success('El cliente ha sido eliminado correctamente.');
        this.cargar(this.paginaActual());
      },
      error: (err) => {
        this.deleting.set(false);
        this.seleccionado.set(null);
        this.notifications.error(extractApiError(err, 'No se pudo eliminar el cliente.'));
      }
    });
  }
}
