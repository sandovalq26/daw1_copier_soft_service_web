import { Injectable } from '@angular/core';
import { Alquiler } from '../interfaces/alquiler';
import { Pago } from '../interfaces/pago';

@Injectable({ providedIn: 'root' })
export class CsvExportService {
  exportarAlquileres(alquileres: Alquiler[]): void {
    const headers = [
      'Código',
      'Documento Cliente',
      'Cliente',
      'Fecha Inicio',
      'Fecha Fin',
      'Periodo',
      'Cantidad Periodo',
      'Total (S/)',
      'Estado'
    ];

    const rows = alquileres.map((a) => [
      a.codAlquiler,
      a.cliente ? `${a.cliente.tipoDocumento}: ${a.cliente.numeroDocumento}` : '',
      a.cliente ? `${a.cliente.nombres} ${a.cliente.apellidos}` : a.codCliente,
      a.fechaInicio,
      a.fechaFin,
      a.periodo,
      String(a.valorPeriodo),
      Number(a.precio).toFixed(2),
      a.estado
    ]);

    this.descargarCsv(headers, rows, `reporte_alquileres_${this.timestamp()}.csv`);
  }

  exportarPagos(pagos: Pago[]): void {
    const headers = [
      'Código',
      'Alquiler',
      'Documento Cliente',
      'Cliente',
      'Tipo Pago',
      'Comprobante',
      'Número',
      'Forma Pago',
      'Medio Pago',
      'Sub Total (S/)',
      'Descuento (S/)',
      'IGV (S/)',
      'Total (S/)',
      'Fecha Pago'
    ];

    const rows = pagos.map((p) => [
      p.codPago,
      p.codAlquiler,
      p.cliente ? `${p.cliente.tipoDocumento}: ${p.cliente.numeroDocumento}` : '',
      p.cliente ? `${p.cliente.nombres} ${p.cliente.apellidos}` : '',
      p.tipoPago,
      p.tipoComprobante?.nombre ?? p.codTipoComprobante,
      p.numeroComprobante,
      p.formaPago,
      p.medioPago?.nombre ?? p.codMedioPago,
      Number(p.subTotal).toFixed(2),
      Number(p.descuento).toFixed(2),
      Number(p.igv).toFixed(2),
      Number(p.importeTotal).toFixed(2),
      p.fechaEmision
    ]);

    this.descargarCsv(headers, rows, `reporte_pagos_${this.timestamp()}.csv`);
  }

  generarContenidoCsv(headers: string[], rows: string[][]): string {
    const escapeCell = (val: string) => {
      const safe = (val ?? '').replace(/"/g, '""');
      return `"${safe}"`;
    };
    const lines = [
      headers.map(escapeCell).join(','),
      ...rows.map((r) => r.map(escapeCell).join(','))
    ];
    return '\uFEFF' + lines.join('\r\n');
  }

  private descargarCsv(headers: string[], rows: string[][], filename: string): void {
    const content = this.generarContenidoCsv(headers, rows);
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }

  private timestamp(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}`;
  }
}
