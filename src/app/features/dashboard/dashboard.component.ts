import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="text-lg font-semibold text-(--color-brand-900)">Dashboard</h1>
    <p class="mt-2 text-sm text-gray-500">KPI cards, GMV chart, and queue alerts land in later phases.</p>
  `,
})
export class DashboardComponent {}
