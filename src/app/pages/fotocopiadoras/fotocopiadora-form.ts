import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { FotocopiadoraService } from '../../services/fotocopiadora.service';
import { CatalogoService } from '../../services/catalogo.service';
import { ProveedorService } from '../../services/proveedor.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Almacen } from '../../interfaces/catalogo';
import { Proveedor } from '../../interfaces/proveedor';
import { FotocopiadoraRequest } from '../../interfaces/fotocopiadora';

@Component({
  selector: 'app-fotocopiadora-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './fotocopiadora-form.html'
})
export class FotocopiadoraForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fotocopiadoraService = inject(FotocopiadoraService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly proveedorService = inject(ProveedorService);
  private readonly notifications = inject(NotificationService);

  readonly almacenes = signal<Almacen[]>([]);
  readonly proveedores = signal<Proveedor[]>([]);
  readonly codFotocopiadora = signal<string | null>(null);
  readonly esEdicion = computed(() => this.codFotocopiadora() !== null);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    codAlmacen: ['', Validators.required],
    codProveedor: ['', Validators.required],
    nombre: ['', Validators.required],
    marca: ['', Validators.required],
    modelo: ['', Validators.required],
    serie: ['', Validators.required],
    anioFabricacion: [new Date().getFullYear(), [Validators.required, Validators.min(1990), Validators.max(2100)]],
    ancho: [50, [Validators.required, Validators.min(1), Validators.max(9999)]],
    alto: [60, [Validators.required, Validators.min(1), Validators.max(9999)]],
    fondo: [50, [Validators.required, Validators.min(1), Validators.max(9999)]],
    estado: ['DISPONIBLE', Validators.required]
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.codFotocopiadora.set(id);
    }

    forkJoin({
      almacenes: this.catalogoService.listarAlmacenes(),
      proveedores: this.proveedorService.listarPaginado(1, 1000)
    }).subscribe({
      next: ({ almacenes, proveedores }) => {
        this.almacenes.set(almacenes);
        this.proveedores.set(proveedores.items);
        if (id) {
          this.cargarEquipo(id);
        } else {
          this.loading.set(false);
        }
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudieron cargar almacenes o proveedores.'));
        this.loading.set(false);
      }
    });
  }

  private cargarEquipo(id: string): void {
    this.fotocopiadoraService.obtenerPorCodigo(id).subscribe({
      next: (f) => {
        this.form.patchValue({
          codAlmacen: f.codAlmacen,
          codProveedor: f.codProveedor,
          nombre: f.nombre,
          marca: f.marca,
          modelo: f.modelo,
          serie: f.serie,
          anioFabricacion: f.anioFabricacion,
          ancho: f.ancho,
          alto: f.alto,
          fondo: f.fondo,
          estado: f.estado
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudo cargar la fotocopiadora.'));
        this.loading.set(false);
      }
    });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.error.set(null);

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const payload: FotocopiadoraRequest = {
      codAlmacen: raw.codAlmacen,
      codProveedor: raw.codProveedor,
      nombre: raw.nombre.trim(),
      marca: raw.marca.trim(),
      modelo: raw.modelo.trim(),
      serie: raw.serie.trim(),
      anioFabricacion: Number(raw.anioFabricacion),
      ancho: Number(raw.ancho),
      alto: Number(raw.alto),
      fondo: Number(raw.fondo),
      estado: raw.estado
    };

    this.saving.set(true);
    const id = this.codFotocopiadora();
    const request$ = id
      ? this.fotocopiadoraService.actualizar(id, payload)
      : this.fotocopiadoraService.crear(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.notifications.success(id ? 'Se actualizó correctamente.' : 'Se guardó correctamente.');
        this.router.navigate(['/fotocopiadoras']);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'No se pudo guardar la fotocopiadora.'));
      }
    });
  }
}
