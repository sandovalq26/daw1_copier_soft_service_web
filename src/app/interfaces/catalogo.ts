export interface Almacen {
  codAlmacen: string;
  nombre: string;
  direccion: string | null;
}

export interface MedioPago {
  codMedioPago: string;
  nombre: string;
}

export interface TipoComprobante {
  codTipoComprobante: string;
  nombre: string;
}
