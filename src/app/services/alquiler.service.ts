import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Alquiler, AlquilerRequest } from '../interfaces/alquiler';
import { MensajeResponse, PaginadoResponse } from '../interfaces/paginado';

@Injectable({ providedIn: 'root' })
export class AlquilerService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/alquileres`;

  listarPaginado(pagina = 1, tamano = 10): Observable<PaginadoResponse<Alquiler>> {
    const params = new HttpParams().set('pagina', pagina).set('tamano', tamano);
    return this.http.get<PaginadoResponse<Alquiler>>(`${this.baseUrl}/paginado`, { params });
  }

  listarEnEjecucion(): Observable<Alquiler[]> {
    return this.http.get<Alquiler[]>(`${this.baseUrl}/en-ejecucion`);
  }

  obtenerPorCodigo(codAlquiler: string): Observable<Alquiler> {
    return this.http.get<Alquiler>(`${this.baseUrl}/${encodeURIComponent(codAlquiler)}`);
  }

  crear(request: AlquilerRequest): Observable<Alquiler> {
    return this.http.post<Alquiler>(this.baseUrl, request);
  }

  actualizar(codAlquiler: string, request: AlquilerRequest): Observable<Alquiler> {
    return this.http.put<Alquiler>(`${this.baseUrl}/${encodeURIComponent(codAlquiler)}`, request);
  }

  eliminar(codAlquiler: string): Observable<MensajeResponse> {
    return this.http.delete<MensajeResponse>(`${this.baseUrl}/${encodeURIComponent(codAlquiler)}`);
  }
}
