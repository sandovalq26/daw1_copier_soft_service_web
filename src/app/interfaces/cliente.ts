export interface Cliente {
  codCliente: string;
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  direccion: string | null;
  telefono: string | null;
  correo: string | null;
  fechaRegistro: string;
}

export interface ClienteRequest {
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  direccion: string | null;
  telefono: string | null;
  correo: string | null;
  fechaRegistro?: string | null;
}
