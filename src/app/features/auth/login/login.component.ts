import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-screen items-center justify-center">
      <p class="text-sm text-gray-500">Login — implemented in Admin Phase 2</p>
    </div>
  `,
})
export class LoginComponent {}
