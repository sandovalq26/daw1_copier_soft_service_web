import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Fotocopiadora, FotocopiadoraRequest } from '../interfaces/fotocopiadora';
import { PaginadoResponse } from '../interfaces/paginado';

@Injectable({ providedIn: 'root' })
export class FotocopiadoraService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/fotocopiadoras`;

  listarPaginado(pagina = 1, tamano = 10): Observable<PaginadoResponse<Fotocopiadora>> {
    const params = new HttpParams().set('pagina', pagina).set('tamano', tamano);
    return this.http.get<PaginadoResponse<Fotocopiadora>>(`${this.baseUrl}/paginado`, { params });
  }

  listarDisponibles(): Observable<Fotocopiadora[]> {
    return this.http.get<Fotocopiadora[]>(`${this.baseUrl}/disponibles`);
  }

  listarPorAlquiler(codAlquiler: string): Observable<Fotocopiadora[]> {
    return this.http.get<Fotocopiadora[]>(`${this.baseUrl}/por-alquiler/${encodeURIComponent(codAlquiler)}`);
  }

  obtenerPorCodigo(codFotocopiadora: string): Observable<Fotocopiadora> {
    return this.http.get<Fotocopiadora>(`${this.baseUrl}/${encodeURIComponent(codFotocopiadora)}`);
  }

  crear(request: FotocopiadoraRequest): Observable<Fotocopiadora> {
    return this.http.post<Fotocopiadora>(this.baseUrl, request);
  }

  actualizar(codFotocopiadora: string, request: FotocopiadoraRequest): Observable<Fotocopiadora> {
    return this.http.put<Fotocopiadora>(`${this.baseUrl}/${encodeURIComponent(codFotocopiadora)}`, request);
  }
}
