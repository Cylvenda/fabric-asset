import { Injectable, signal } from '@angular/core';

export interface AppNotification {
  type: 'success' | 'error';
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  readonly current = signal<AppNotification | null>(null);

  success(message: string): void {
    this.current.set({ type: 'success', message });
  }

  error(message: string): void {
    this.current.set({ type: 'error', message });
  }

  clear(): void {
    this.current.set(null);
  }
}
