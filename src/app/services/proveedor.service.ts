import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Proveedor, ProveedorRequest } from '../interfaces/proveedor';
import { PaginadoResponse } from '../interfaces/paginado';

@Injectable({ providedIn: 'root' })
export class ProveedorService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/proveedores`;

  listarPaginado(pagina = 1, tamano = 10): Observable<PaginadoResponse<Proveedor>> {
    const params = new HttpParams().set('pagina', pagina).set('tamano', tamano);
    return this.http.get<PaginadoResponse<Proveedor>>(`${this.baseUrl}/paginado`, { params });
  }

  obtenerPorCodigo(codProveedor: string): Observable<Proveedor> {
    return this.http.get<Proveedor>(`${this.baseUrl}/${encodeURIComponent(codProveedor)}`);
  }

  crear(request: ProveedorRequest): Observable<Proveedor> {
    return this.http.post<Proveedor>(this.baseUrl, request);
  }

  actualizar(codProveedor: string, request: ProveedorRequest): Observable<Proveedor> {
    return this.http.put<Proveedor>(`${this.baseUrl}/${encodeURIComponent(codProveedor)}`, request);
  }
}
