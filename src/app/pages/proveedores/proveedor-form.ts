import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProveedorService } from '../../services/proveedor.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { ProveedorRequest } from '../../interfaces/proveedor';

@Component({
  selector: 'app-proveedor-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './proveedor-form.html'
})
export class ProveedorForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly proveedorService = inject(ProveedorService);
  private readonly notifications = inject(NotificationService);

  readonly codProveedor = signal<string | null>(null);
  readonly esEdicion = computed(() => this.codProveedor() !== null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    rucEmpresa: ['', [Validators.required, Validators.pattern(/^\d{11}$/)]],
    razonSocial: ['', Validators.required],
    correo: ['', Validators.email],
    direccion: ['']
  });

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.codProveedor.set(id);
      this.cargarProveedor(id);
    }
  }

  private cargarProveedor(id: string): void {
    this.loading.set(true);
    this.proveedorService.obtenerPorCodigo(id).subscribe({
      next: (prov) => {
        this.form.patchValue({
          rucEmpresa: prov.rucEmpresa,
          razonSocial: prov.razonSocial,
          correo: prov.correo ?? '',
          direccion: prov.direccion ?? ''
        });
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudo cargar el proveedor.'));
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
    const payload: ProveedorRequest = {
      rucEmpresa: raw.rucEmpresa.trim(),
      razonSocial: raw.razonSocial.trim(),
      correo: raw.correo.trim() || null,
      direccion: raw.direccion.trim() || null
    };

    this.saving.set(true);
    const id = this.codProveedor();
    const request$ = id ? this.proveedorService.actualizar(id, payload) : this.proveedorService.crear(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.notifications.success(id ? 'Se actualizó correctamente.' : 'Se guardó correctamente.');
        this.router.navigate(['/proveedores']);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'No se pudo guardar el proveedor.'));
      }
    });
  }
}
