export type RolSistema = 'ADMINISTRADOR' | 'RECEPCIONISTA' | 'TECNICO';

export interface LoginRequest {
  usuario: string;
  contrasena: string;
}

export interface Empleado {
  codEmpleado: string;
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  cargo: string;
  telefono: string | null;
  correo: string | null;
  fechaContratacion: string;
  tieneUsuario: boolean;
  codUsuario?: string | null;
  usuario: string | null;
}

export interface EmpleadoRequest {
  tipoDocumento: string;
  numeroDocumento: string;
  nombres: string;
  apellidos: string;
  cargo: string;
  telefono: string | null;
  correo: string | null;
  fechaContratacion?: string | null;
  tieneUsuario: boolean;
  usuario: string | null;
  contrasena: string | null;
}

export interface LoginResponse {
  token: string;
  expiraEn: string;
  usuario: Empleado;
}
