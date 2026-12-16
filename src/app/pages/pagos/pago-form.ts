import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { PagoService } from '../../services/pago.service';
import { AlquilerService } from '../../services/alquiler.service';
import { CatalogoService } from '../../services/catalogo.service';
import { NotificationService } from '../../core/notification.service';
import { extractApiError } from '../../core/http-error.util';
import { Alquiler } from '../../interfaces/alquiler';
import { MedioPago, TipoComprobante } from '../../interfaces/catalogo';
import { PagoRequest } from '../../interfaces/pago';

@Component({
  selector: 'app-pago-form',
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe],
  templateUrl: './pago-form.html'
})
export class PagoForm implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly pagoService = inject(PagoService);
  private readonly alquilerService = inject(AlquilerService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly notifications = inject(NotificationService);

  readonly alquileresEnEjecucion = signal<Alquiler[]>([]);
  readonly tiposComprobante = signal<TipoComprobante[]>([]);
  readonly mediosPago = signal<MedioPago[]>([]);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly submitted = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    tipoPago: ['ALQUILER', Validators.required],
    codAlquiler: ['', Validators.required],
    codTipoComprobante: ['', Validators.required],
    numeroComprobante: ['', [Validators.required, Validators.maxLength(9)]],
    formaPago: ['CONTADO', Validators.required],
    codMedioPago: ['', Validators.required],
    fechaEmision: [new Date().toISOString().slice(0, 10), Validators.required],
    subTotal: [0, [Validators.required, Validators.min(0)]],
    descuento: [0, [Validators.required, Validators.min(0)]],
    igv: [0, [Validators.required, Validators.min(0)]],
    importeTotal: [0, [Validators.required, Validators.min(0.01)]],
    pagoCompleto: [false]
  });

  ngOnInit(): void {
    forkJoin({
      alquileres: this.alquilerService.listarEnEjecucion(),
      tiposComp: this.catalogoService.listarTiposComprobante(),
      medios: this.catalogoService.listarMediosPago()
    }).subscribe({
      next: ({ alquileres, tiposComp, medios }) => {
        this.alquileresEnEjecucion.set(alquileres);
        this.tiposComprobante.set(tiposComp);
        this.mediosPago.set(medios);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(extractApiError(err, 'No se pudieron cargar los catálogos para el pago.'));
        this.loading.set(false);
      }
    });

    this.form.controls.codAlquiler.valueChanges.subscribe((codAlq) => {
      const alq = this.alquileresEnEjecucion().find((a) => a.codAlquiler === codAlq);
      if (alq && alq.precio > 0) {
        const subTotal = Number(alq.precio.toFixed(2));
        const igv = Number((subTotal * 0.18).toFixed(2));
        this.form.patchValue({ subTotal, igv }, { emitEvent: false });
        this.recalcularTotal();
      }
    });

    this.form.controls.subTotal.valueChanges.subscribe(() => this.recalcularTotal());
    this.form.controls.descuento.valueChanges.subscribe(() => this.recalcularTotal());
    this.form.controls.igv.valueChanges.subscribe(() => this.recalcularTotal());
  }

  recalcularTotal(): void {
    const sub = Number(this.form.controls.subTotal.value) || 0;
    const desc = Number(this.form.controls.descuento.value) || 0;
    const igv = Number(this.form.controls.igv.value) || 0;
    const total = Math.max(0, Number((sub - desc + igv).toFixed(2)));
    this.form.controls.importeTotal.setValue(total, { emitEvent: false });
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.error.set(null);
    this.recalcularTotal();

    if (this.form.invalid) {
      return;
    }

    const raw = this.form.getRawValue();
    const payload: PagoRequest = {
      tipoPago: raw.tipoPago,
      codAlquiler: raw.codAlquiler,
      codTipoComprobante: raw.codTipoComprobante,
      numeroComprobante: raw.numeroComprobante.trim(),
      formaPago: raw.formaPago,
      codMedioPago: raw.codMedioPago,
      fechaEmision: raw.fechaEmision,
      subTotal: Number(raw.subTotal),
      descuento: Number(raw.descuento),
      igv: Number(raw.igv),
      importeTotal: Number(raw.importeTotal),
      pagoCompleto: raw.pagoCompleto
    };

    this.saving.set(true);
    this.pagoService.registrar(payload).subscribe({
      next: (resp) => {
        this.saving.set(false);
        this.notifications.success(resp.mensaje || 'Pago registrado correctamente.');
        this.router.navigate(['/pagos']);
      },
      error: (err) => {
        this.saving.set(false);
        this.error.set(extractApiError(err, 'No se pudo registrar el pago.'));
      }
    });
  }
}
