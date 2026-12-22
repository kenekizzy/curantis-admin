import { Injectable, signal } from '@angular/core';

// A single displayed toast — rendered by ToastContainerComponent in the shell.
export interface Toast {
  id: number;
  message: string;
  variant: 'success' | 'error';
}

const AUTO_DISMISS_MS = 3000;

// App-wide toast queue. Every feature's NgRx effects call success()/error() here
// after a mutation resolves (e.g. "User status updated", "Payout released") —
// it's the one place that owns the visible toast list and its auto-dismiss timers.
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  success(message: string): void {
    this.push(message, 'success');
  }

  error(message: string): void {
    this.push(message, 'error');
  }

  dismiss(id: number): void {
    this.toasts.update((toasts) => toasts.filter((t) => t.id !== id));
  }

  // Appends a toast and schedules its own removal — callers never need to
  // dismiss a toast themselves unless the user clicks it away early.
  private push(message: string, variant: Toast['variant']): void {
    const id = this.nextId++;
    this.toasts.update((toasts) => [...toasts, { id, message, variant }]);
    setTimeout(() => this.dismiss(id), AUTO_DISMISS_MS);
  }
}
