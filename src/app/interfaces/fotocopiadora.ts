import { Almacen } from './catalogo';
import { Proveedor } from './proveedor';

export interface Fotocopiadora {
  codFotocopiadora: string;
  codAlmacen: string;
  codProveedor: string;
  nombre: string;
  modelo: string;
  serie: string;
  marca: string;
  anioFabricacion: number;
  ancho: number;
  alto: number;
  fondo: number;
  estado: string;
  almacen?: Almacen | null;
  proveedor?: Proveedor | null;
}

export interface FotocopiadoraRequest {
  codAlmacen: string;
  codProveedor: string;
  nombre: string;
  modelo: string;
  serie: string;
  marca: string;
  anioFabricacion: number;
  ancho: number;
  alto: number;
  fondo: number;
  estado: string;
}
