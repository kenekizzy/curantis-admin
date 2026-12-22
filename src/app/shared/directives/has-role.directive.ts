import { Directive, TemplateRef, ViewContainerRef, inject, effect, input } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAdminRole } from '../../core/auth/auth.selectors';
import { AdminUser } from '../../core/auth/auth.state';

// Structural directive for template-level role gating: `*hasRole="['SUPER_ADMIN']"`
// renders its host element only if the signed-in admin has one of the listed
// roles, and removes it entirely otherwise (not just hidden via CSS). Reactive
// to role changes via the `effect()` reading a signal, so it updates live if the
// admin's role ever changes mid-session without a full page reload. This is a
// UX convenience, same caveat as adminRoleGuard — the backend re-checks every
// /admin/* endpoint independently.
@Directive({ selector: '[hasRole]', standalone: true })
export class HasRoleDirective {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly role = inject(Store).selectSignal(selectAdminRole);

  readonly hasRole = input.required<AdminUser['adminRole'][]>();

  constructor() {
    effect(() => {
      const allowedRoles = this.hasRole();
      const currentRole = this.role();
      this.viewContainer.clear();
      if (currentRole && allowedRoles.includes(currentRole)) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
