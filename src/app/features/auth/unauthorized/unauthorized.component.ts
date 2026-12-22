import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../../../shared/components/logo/logo.component';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-screen flex-col items-center justify-center gap-3 bg-[var(--background)] px-4 text-center">
      <div class="surface-card fade-in flex max-w-sm flex-col items-center gap-2.5 rounded-xl p-8">
        <app-logo size="md" class="mb-2" />
        <h1 class="text-base font-semibold text-[var(--foreground)]">Not authorized</h1>
        <p class="text-xs text-[var(--muted-foreground)]">Your admin role doesn't have access to this page.</p>
        <a routerLink="/dashboard" class="btn-primary focus-ring mt-2 rounded-lg px-4 py-2 text-xs font-semibold">
          Back to dashboard
        </a>
      </div>
    </div>
  `,
})
export class UnauthorizedComponent {}
