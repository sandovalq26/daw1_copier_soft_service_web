import { Cliente } from './cliente';
import { MedioPago, TipoComprobante } from './catalogo';
import { Alquiler } from './alquiler';

export interface Pago {
  codPago: string;
  tipoPago: string;
  codAlquiler: string;
  codTipoComprobante: string;
  numeroComprobante: string;
  formaPago: string;
  codMedioPago: string;
  fechaEmision: string;
  subTotal: number;
  descuento: number;
  igv: number;
  importeTotal: number;
  tipoComprobante?: TipoComprobante | null;
  medioPago?: MedioPago | null;
  cliente?: Cliente | null;
}

export interface PagoRequest {
  tipoPago: string;
  codAlquiler: string;
  codTipoComprobante: string;
  numeroComprobante: string;
  formaPago: string;
  codMedioPago: string;
  fechaEmision: string;
  subTotal: number;
  descuento: number;
  igv: number;
  importeTotal: number;
  pagoCompleto: boolean;
}

export interface PagoCreadoResponse {
  codPago: string;
  codAlquiler: string;
  pagoCompleto: boolean;
  mensaje: string;
}

export interface DashboardResumen {
  totalEmpleados: number;
  totalClientes: number;
  totalFotocopiadoras: number;
  alquileresActivos: number;
  ultimosAlquileres: Alquiler[];
  ultimosPagos: Pago[];
}
