import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Pago, PagoCreadoResponse, PagoRequest } from '../interfaces/pago';
import { PaginadoResponse } from '../interfaces/paginado';

@Injectable({ providedIn: 'root' })
export class PagoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/pagos`;

  listarPaginado(pagina = 1, tamano = 10): Observable<PaginadoResponse<Pago>> {
    const params = new HttpParams().set('pagina', pagina).set('tamano', tamano);
    return this.http.get<PaginadoResponse<Pago>>(`${this.baseUrl}/paginado`, { params });
  }

  registrar(request: PagoRequest): Observable<PagoCreadoResponse> {
    return this.http.post<PagoCreadoResponse>(this.baseUrl, request);
  }
}
