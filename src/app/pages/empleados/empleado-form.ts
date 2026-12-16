import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmpleadoService } from '../../services/empleado.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { EmpleadoRequest } from '../../interfaces/auth';

@Component({
  selector: 'app-empleado-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './empleado-form.html'
})
export class EmpleadoForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly empleadoService = inject(EmpleadoService);
  private readonly notifications = inject(NotificationService);

  readonly cargos = ['ADMINISTRADOR', 'RECEPCIONISTA', 'TECNICO'];
  readonly codEmpleado = signal<string | null>(null);
  readonly esEdicion = computed(() => this.codEmpleado() !== null);
  readonly tieneUsuarioActual = signal(false);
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
    cargo: ['', Validators.required],
    tieneUsuario: [false],
    usuario: [''],
    contrasena: ['']
  });

  ngOnInit(): void {
    this.form.controls.tipoDocumento.valueChanges.subscribe((tipo) => this.aplicarReglaDocumento(tipo));
    this.form.controls.tieneUsuario.valueChanges.subscribe((activo) => this.aplicarReglaUsuario(activo));

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.codEmpleado.set(id);
      this.cargarEmpleado(id);
    } else {
      this.aplicarReglaDocumento('DNI');
      this.aplicarReglaUsuario(false);
    }
  }

  get docMaxLength(): number {
    const tipo = this.form.controls.tipoDocumento.value;
    if (tipo === 'DNI') return 8;
    if (tipo === 'RUC') return 11;
    return 15;
  }

  private cargarEmpleado(id: string): void {
    this.loading.set(true);
    this.empleadoService.obtenerPorCodigo(id).subscribe({
      next: (emp) => {
        this.tieneUsuarioActual.set(emp.tieneUsuario);
        this.form.patchValue({
          tipoDocumento: emp.tipoDocumento,
          numeroDocumento: emp.numeroDocumento,
          nombres: emp.nombres,
          apellidos: emp.apellidos,
          telefono: emp.telefono ?? '',
          correo: emp.correo ?? '',
          cargo: emp.cargo,
          tieneUsuario: emp.tieneUsuario,
          usuario: emp.usuario ?? '',
          contrasena: ''
        });
        this.aplicarReglaDocumento(emp.tipoDocumento);
        this.aplicarReglaUsuario(emp.tieneUsuario);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudo cargar el empleado.'));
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

  private aplicarReglaUsuario(activo: boolean): void {
    const usr = this.form.controls.usuario;
    const pwd = this.form.controls.contrasena;

    if (activo) {
      usr.setValidators([Validators.required]);
      if (this.esEdicion() && this.tieneUsuarioActual()) {
        pwd.clearValidators();
      } else {
        pwd.setValidators([Validators.required]);
      }
    } else {
      usr.clearValidators();
      pwd.clearValidators();
    }
    usr.updateValueAndValidity({ emitEvent: false });
    pwd.updateValueAndValidity({ emitEvent: false });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.error.set(null);

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const payload: EmpleadoRequest = {
      tipoDocumento: raw.tipoDocumento,
      numeroDocumento: raw.numeroDocumento.trim(),
      nombres: raw.nombres.trim(),
      apellidos: raw.apellidos.trim(),
      cargo: raw.cargo,
      telefono: raw.telefono.trim() || null,
      correo: raw.correo.trim() || null,
      tieneUsuario: raw.tieneUsuario,
      usuario: raw.tieneUsuario ? raw.usuario.trim() : null,
      contrasena: raw.tieneUsuario && raw.contrasena.trim() ? raw.contrasena : null
    };

    this.saving.set(true);
    const id = this.codEmpleado();
    const request$ = id
      ? this.empleadoService.actualizar(id, payload)
      : this.empleadoService.crear(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.notifications.success(id ? 'Se actualizó correctamente.' : 'Se guardó correctamente.');
        this.router.navigate(['/empleados']);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'No se pudo guardar el empleado.'));
      }
    });
  }
}
