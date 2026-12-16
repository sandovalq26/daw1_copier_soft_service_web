import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Cliente, ClienteRequest } from '../interfaces/cliente';
import { MensajeResponse, PaginadoResponse } from '../interfaces/paginado';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/clientes`;

  listarPaginado(pagina = 1, tamano = 10): Observable<PaginadoResponse<Cliente>> {
    const params = new HttpParams().set('pagina', pagina).set('tamano', tamano);
    return this.http.get<PaginadoResponse<Cliente>>(`${this.baseUrl}/paginado`, { params });
  }

  obtenerPorCodigo(codCliente: string): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.baseUrl}/${encodeURIComponent(codCliente)}`);
  }

  crear(request: ClienteRequest): Observable<Cliente> {
    return this.http.post<Cliente>(this.baseUrl, request);
  }

  actualizar(codCliente: string, request: ClienteRequest): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.baseUrl}/${encodeURIComponent(codCliente)}`, request);
  }

  eliminar(codCliente: string): Observable<MensajeResponse> {
    return this.http.delete<MensajeResponse>(`${this.baseUrl}/${encodeURIComponent(codCliente)}`);
  }
}
