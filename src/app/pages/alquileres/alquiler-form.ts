import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AlquilerService } from '../../services/alquiler.service';
import { ClienteService } from '../../services/cliente.service';
import { FotocopiadoraService } from '../../services/fotocopiadora.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Cliente } from '../../interfaces/cliente';
import { Fotocopiadora } from '../../interfaces/fotocopiadora';
import { AlquilerRequest } from '../../interfaces/alquiler';

@Component({
  selector: 'app-alquiler-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './alquiler-form.html'
})
export class AlquilerForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly alquilerService = inject(AlquilerService);
  private readonly clienteService = inject(ClienteService);
  private readonly fotocopiadoraService = inject(FotocopiadoraService);
  private readonly notifications = inject(NotificationService);

  readonly clientes = signal<Cliente[]>([]);
  readonly catalogoDisponible = signal<Fotocopiadora[]>([]);
  readonly asignadas = signal<Fotocopiadora[]>([]);
  readonly fotoSeleccionada = signal('');

  readonly codAlquiler = signal<string | null>(null);
  readonly esEdicion = computed(() => this.codAlquiler() !== null);
  readonly esFinalizado = signal(false);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly error = signal<string | null>(null);

  readonly opcionesDisponibles = computed(() => {
    const asignadasIds = new Set(this.asignadas().map((f) => f.codFotocopiadora));
    return this.catalogoDisponible().filter((f) => !asignadasIds.has(f.codFotocopiadora));
  });

  readonly form = this.fb.nonNullable.group({
    codCliente: ['', Validators.required],
    fechaInicio: [this.hoyIso(), Validators.required],
    fechaFin: [this.hoyIso(), Validators.required],
    periodo: ['MES', Validators.required],
    valorPeriodo: [1, [Validators.required, Validators.min(1), Validators.max(9999)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    estado: ['REGISTRADO', Validators.required]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.codAlquiler.set(id);
    }

    forkJoin({
      clientes: this.clienteService.listarPaginado(1, 1000),
      disponibles: this.fotocopiadoraService.listarDisponibles()
    }).subscribe({
      next: ({ clientes, disponibles }) => {
        const ordenados = [...clientes.items].sort((a, b) =>
          `${a.apellidos} ${a.nombres}`.localeCompare(`${b.apellidos} ${b.nombres}`)
        );
        this.clientes.set(ordenados);
        this.catalogoDisponible.set(disponibles);
        if (id) {
          this.cargarAlquiler(id);
        } else {
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudieron cargar los datos para el alquiler.'));
        this.loading.set(false);
      }
    });
  }

  private cargarAlquiler(id: string): void {
    this.alquilerService.obtenerPorCodigo(id).subscribe({
      next: (alq) => {
        const finalizado = alq.estado?.toUpperCase() === 'FINALIZADO';
        this.esFinalizado.set(finalizado);
        this.form.patchValue({
          codCliente: alq.codCliente,
          fechaInicio: alq.fechaInicio,
          fechaFin: alq.fechaFin,
          periodo: alq.periodo,
          valorPeriodo: alq.valorPeriodo,
          precio: alq.precio,
          estado: alq.estado
        });
        if (finalizado) {
          this.form.disable();
        }
        const fotos = alq.fotocopiadoras ?? [];
        this.asignadas.set(fotos);
        // Añadir las fotos asignadas al catálogo para poder quitarlas y re-agregarlas en edición
        const existentes = new Map(this.catalogoDisponible().map((f) => [f.codFotocopiadora, f]));
        for (const f of fotos) {
          existentes.set(f.codFotocopiadora, f);
        }
        this.catalogoDisponible.set(Array.from(existentes.values()));
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudo cargar el alquiler.'));
        this.loading.set(false);
      }
    });
  }

  agregarFotocopiadora(): void {
    const cod = this.fotoSeleccionada();
    if (!cod) return;

    const equipo = this.catalogoDisponible().find((f) => f.codFotocopiadora === cod);
    if (!equipo) return;

    if (!this.asignadas().some((f) => f.codFotocopiadora === cod)) {
      this.asignadas.update((list) => [...list, equipo]);
    }
    this.fotoSeleccionada.set('');
  }

  quitarFotocopiadora(cod: string): void {
    this.asignadas.update((list) => list.filter((f) => f.codFotocopiadora !== cod));
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.error.set(null);

    if (this.esFinalizado() || this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    if (raw.fechaFin < raw.fechaInicio) {
      this.error.set('La fecha de fin no puede ser anterior a la fecha de inicio.');
      return;
    }

    const payload: AlquilerRequest = {
      codCliente: raw.codCliente,
      fechaInicio: raw.fechaInicio,
      fechaFin: raw.fechaFin,
      periodo: raw.periodo,
      valorPeriodo: Number(raw.valorPeriodo),
      precio: Number(raw.precio),
      estado: raw.estado,
      codFotocopiadoras: this.asignadas().map((f) => f.codFotocopiadora)
    };

    this.saving.set(true);
    const id = this.codAlquiler();
    const request$ = id ? this.alquilerService.actualizar(id, payload) : this.alquilerService.crear(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.notifications.success(id ? 'Se actualizó correctamente.' : 'Se guardó correctamente.');
        this.router.navigate(['/alquileres']);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'No se pudo guardar el alquiler.'));
      }
    });
  }

  private hoyIso(): string {
    return new Date().toISOString().slice(0, 10);
  }
}
