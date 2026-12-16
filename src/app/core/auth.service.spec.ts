import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should store JWT and resolve role routes on login', () => {
    service.login({ usuario: 'jsolsol', contrasena: 'jsolsol123' }).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({
      token: 'jwt-test-token',
      expiraEn: '2026-12-31T00:00:00Z',
      usuario: {
        codEmpleado: 'E0003',
        tipoDocumento: 'DNI',
        numeroDocumento: '12345678',
        nombres: 'Jose',
        apellidos: 'Solsol',
        cargo: 'TECNICO',
        telefono: null,
        correo: null,
        fechaContratacion: '2026-01-01',
        tieneUsuario: true,
        usuario: 'jsolsol'
      }
    });

    expect(service.isAuthenticated()).toBe(true);
    expect(service.rol()).toBe('TECNICO');
    expect(service.iniciales()).toBe('JS');
    expect(service.esAdmin()).toBe(false);
    expect(service.rutaInicioPorRol()).toBe('/alquileres');

    service.logout(false);
    expect(service.isAuthenticated()).toBe(false);
  });
});
