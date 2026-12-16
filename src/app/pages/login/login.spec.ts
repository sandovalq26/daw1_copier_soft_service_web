import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();
  });

  it('should create login component and toggle password visibility', () => {
    const fixture = TestBed.createComponent(Login);
    const comp = fixture.componentInstance;
    fixture.detectChanges();

    expect(comp.showPassword()).toBe(false);
    comp.togglePassword();
    expect(comp.showPassword()).toBe(true);
  });
});
