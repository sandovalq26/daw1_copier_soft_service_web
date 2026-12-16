import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Empleado, LoginRequest, LoginResponse, RolSistema } from '../interfaces/auth';

const TOKEN_KEY = 'copier_soft_token';
const USER_KEY = 'copier_soft_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private readonly tokenSignal = signal<string | null>(this.readStoredToken());
  private readonly empleadoSignal = signal<Empleado | null>(this.readStoredUser());

  readonly token = this.tokenSignal.asReadonly();
  readonly empleado = this.empleadoSignal.asReadonly();

  readonly isAuthenticated = computed(() => Boolean(this.tokenSignal() && this.empleadoSignal()?.cargo));

  readonly rol = computed<string>(() => (this.empleadoSignal()?.cargo ?? '').trim().toUpperCase());

  readonly nombreCompleto = computed<string>(() => {
    const emp = this.empleadoSignal();
    return emp ? `${emp.nombres} ${emp.apellidos}`.trim() : 'Usuario';
  });

  readonly iniciales = computed<string>(() => {
    const emp = this.empleadoSignal();
    if (!emp) {
      return 'US';
    }
    const n = emp.nombres?.trim().charAt(0) ?? '';
    const a = emp.apellidos?.trim().charAt(0) ?? '';
    return (n + a).toUpperCase() || 'US';
  });

  readonly esAdmin = computed(() => this.tieneRol('ADMINISTRADOR'));
  readonly esAdminORecepcionista = computed(() => this.tieneRol('ADMINISTRADOR', 'RECEPCIONISTA'));

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, credentials).pipe(
      tap((response) => {
        if (response?.token && response?.usuario) {
          this.saveSession(response.token, response.usuario);
        }
      })
    );
  }

  tieneRol(...roles: RolSistema[]): boolean {
    const cargo = this.rol();
    return roles.some((r) => r.toUpperCase() === cargo);
  }

  rutaInicioPorRol(): string {
    return this.esAdminORecepcionista() ? '/dashboard' : '/alquileres';
  }

  getStoredToken(): string | null {
    return this.readStoredToken();
  }

  logout(redirect = true): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    this.tokenSignal.set(null);
    this.empleadoSignal.set(null);
    if (redirect) {
      this.router.navigate(['/login']);
    }
  }

  private saveSession(token: string, empleado: Empleado): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(empleado));
    this.tokenSignal.set(token);
    this.empleadoSignal.set(empleado);
  }

  private readStoredToken(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  private readStoredUser(): Empleado | null {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as Empleado) : null;
    } catch {
      return null;
    }
  }
}
