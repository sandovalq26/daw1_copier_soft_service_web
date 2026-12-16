import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Empleado, EmpleadoRequest } from '../interfaces/auth';
import { MensajeResponse } from '../interfaces/paginado';

@Injectable({ providedIn: 'root' })
export class EmpleadoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/empleados`;

  listar(): Observable<Empleado[]> {
    return this.http.get<Empleado[]>(this.baseUrl);
  }

  obtenerPorCodigo(codEmpleado: string): Observable<Empleado> {
    return this.http.get<Empleado>(`${this.baseUrl}/${encodeURIComponent(codEmpleado)}`);
  }

  crear(request: EmpleadoRequest): Observable<Empleado> {
    return this.http.post<Empleado>(this.baseUrl, request);
  }

  actualizar(codEmpleado: string, request: EmpleadoRequest): Observable<Empleado> {
    return this.http.put<Empleado>(`${this.baseUrl}/${encodeURIComponent(codEmpleado)}`, request);
  }

  eliminar(codEmpleado: string): Observable<MensajeResponse> {
    return this.http.delete<MensajeResponse>(`${this.baseUrl}/${encodeURIComponent(codEmpleado)}`);
  }
}
