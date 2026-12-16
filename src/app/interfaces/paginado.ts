export interface PaginadoResponse<T> {
  items: T[];
  paginaActual: number;
  tamanoPagina: number;
  totalRegistros: number;
  totalPaginas: number;
}

export interface MensajeResponse {
  codigo: string;
  mensaje: string;
}

export interface ErrorResponse {
  status: number;
  error: string;
  mensaje: string;
  timestamp?: string;
}
