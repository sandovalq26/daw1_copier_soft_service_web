import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClienteService } from '../../services/cliente.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { ClienteRequest } from '../../interfaces/cliente';

@Component({
  selector: 'app-cliente-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './cliente-form.html'
})
export class ClienteForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly clienteService = inject(ClienteService);
  private readonly notifications = inject(NotificationService);

  readonly codCliente = signal<string | null>(null);
  readonly esEdicion = computed(() => this.codCliente() !== null);
  readonly fechaRegistro = signal<string | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    tipoDocumento: ['DNI', Validators.required],
    numeroDocumento: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    nombres: ['', Validators.required],
    apellidos: ['', Validators.required],
    telefono: [''],
    correo: ['', Validators.email],
    direccion: ['']
  });

  ngOnInit(): void {
    this.form.controls.tipoDocumento.valueChanges.subscribe((tipo) => this.aplicarReglaDocumento(tipo));

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.codCliente.set(id);
      this.cargarCliente(id);
    }
  }

  get docMaxLength(): number {
    const tipo = this.form.controls.tipoDocumento.value;
    if (tipo === 'DNI') return 8;
    if (tipo === 'RUC') return 11;
    return 15;
  }

  private cargarCliente(id: string): void {
    this.loading.set(true);
    this.clienteService.obtenerPorCodigo(id).subscribe({
      next: (cli) => {
        this.fechaRegistro.set(cli.fechaRegistro);
        this.form.patchValue({
          tipoDocumento: cli.tipoDocumento,
          numeroDocumento: cli.numeroDocumento,
          nombres: cli.nombres,
          apellidos: cli.apellidos,
          telefono: cli.telefono ?? '',
          correo: cli.correo ?? '',
          direccion: cli.direccion ?? ''
        });
        this.aplicarReglaDocumento(cli.tipoDocumento);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudo cargar el cliente.'));
        this.loading.set(false);
      }
    });
  }

  private aplicarReglaDocumento(tipo: string): void {
    const ctrl = this.form.controls.numeroDocumento;
    if (tipo === 'DNI') {
      ctrl.setValidators([Validators.required, Validators.pattern(/^\d{8}$/)]);
    } else if (tipo === 'RUC') {
      ctrl.setValidators([Validators.required, Validators.pattern(/^\d{11}$/)]);
    } else {
      ctrl.setValidators([Validators.required, Validators.pattern(/^\d{8,15}$/)]);
    }
    ctrl.updateValueAndValidity({ emitEvent: false });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.error.set(null);

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const payload: ClienteRequest = {
      tipoDocumento: raw.tipoDocumento,
      numeroDocumento: raw.numeroDocumento.trim(),
      nombres: raw.nombres.trim(),
      apellidos: raw.apellidos.trim(),
      telefono: raw.telefono.trim() || null,
      correo: raw.correo.trim() || null,
      direccion: raw.direccion.trim() || null
    };

    this.saving.set(true);
    const id = this.codCliente();
    const request$ = id ? this.clienteService.actualizar(id, payload) : this.clienteService.crear(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.notifications.success(id ? 'Se actualizó correctamente.' : 'Se guardó correctamente.');
        this.router.navigate(['/clientes']);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'No se pudo guardar el cliente.'));
      }
    });
  }
}
