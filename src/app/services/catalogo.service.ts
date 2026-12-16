import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Almacen, MedioPago, TipoComprobante } from '../interfaces/catalogo';

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  listarAlmacenes(): Observable<Almacen[]> {
    return this.http.get<Almacen[]>(`${this.apiUrl}/almacenes`);
  }

  listarMediosPago(): Observable<MedioPago[]> {
    return this.http.get<MedioPago[]>(`${this.apiUrl}/medios-pago`);
  }

  listarTiposComprobante(): Observable<TipoComprobante[]> {
    return this.http.get<TipoComprobante[]>(`${this.apiUrl}/tipos-comprobante`);
  }
}
