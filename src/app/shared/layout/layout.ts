import { Component, computed, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { NotificationService } from '../../core/notification.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.html'
})
export class Layout {
  readonly auth = inject(AuthService);
  readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  readonly sidebarOpen = signal(false);
  readonly userMenuOpen = signal(false);
  readonly headerTitle = signal('Panel');
  readonly swaggerUrl = environment.swaggerUrl;

  readonly homeRoute = computed(() => this.auth.rutaInicioPorRol());

  constructor() {
    this.updateTitle();
    this.router.events
      .pipe(filter((ev) => ev instanceof NavigationEnd))
      .subscribe(() => {
        this.sidebarOpen.set(false);
        this.userMenuOpen.set(false);
        this.updateTitle();
      });
  }

  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update((v) => !v);
  }

  logout(): void {
    this.auth.logout(true);
  }

  private updateTitle(): void {
    let current = this.router.routerState.snapshot.root;
    let title = 'Panel';
    while (current.firstChild) {
      current = current.firstChild;
      if (current.data?.['title']) {
        title = current.data['title'] as string;
      }
    }
    this.headerTitle.set(title);
  }
}
