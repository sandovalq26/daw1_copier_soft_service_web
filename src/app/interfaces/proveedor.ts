export interface Proveedor {
  codProveedor: string;
  rucEmpresa: string;
  razonSocial: string;
  direccion: string | null;
  correo: string | null;
}

export interface ProveedorRequest {
  rucEmpresa: string;
  razonSocial: string;
  direccion: string | null;
  correo: string | null;
}
