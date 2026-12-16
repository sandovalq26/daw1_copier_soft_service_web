import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  type: 'success' | 'danger' | 'warning' | 'info';
  text: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly toastSignal = signal<ToastMessage | null>(null);
  private timerId: ReturnType<typeof setTimeout> | null = null;

  readonly toast = this.toastSignal.asReadonly();

  show(text: string, type: ToastMessage['type'] = 'success', durationMs = 3500): void {
    if (this.timerId) {
      clearTimeout(this.timerId);
    }
    this.toastSignal.set({ type, text });
    if (durationMs > 0) {
      this.timerId = setTimeout(() => {
        this.toastSignal.set(null);
      }, durationMs);
    }
  }

  success(text: string): void {
    this.show(text, 'success');
  }

  error(text: string): void {
    this.show(text, 'danger', 5000);
  }

  clear(): void {
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    this.toastSignal.set(null);
  }
}
