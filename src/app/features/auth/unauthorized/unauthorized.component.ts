import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-screen flex-col items-center justify-center gap-2 bg-(--color-surface-950) text-center">
      <h1 class="text-lg font-semibold text-gray-100">Not authorized</h1>
      <p class="text-sm text-gray-500">Your admin role doesn't have access to this page.</p>
      <a routerLink="/dashboard" class="mt-2 text-sm text-(--color-brand-600) hover:underline">Back to dashboard</a>
    </div>
  `,
})
export class UnauthorizedComponent {}
