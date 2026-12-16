import { Cliente } from './cliente';
import { Empleado } from './auth';
import { Fotocopiadora } from './fotocopiadora';

export interface Alquiler {
  codAlquiler: string;
  codEmpleado: string;
  codCliente: string;
  fechaInicio: string;
  fechaFin: string;
  periodo: string;
  valorPeriodo: number;
  precio: number;
  estado: string;
  fechaRegistro: string;
  cliente?: Cliente | null;
  empleado?: Empleado | null;
  fotocopiadoras?: Fotocopiadora[];
}

export interface AlquilerRequest {
  codCliente: string;
  fechaInicio: string;
  fechaFin: string;
  periodo: string;
  valorPeriodo: number;
  precio: number;
  estado: string;
  codFotocopiadoras: string[];
}
