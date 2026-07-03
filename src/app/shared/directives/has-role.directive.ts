import { Directive, TemplateRef, ViewContainerRef, inject, effect, input } from '@angular/core';
import { Store } from '@ngrx/store';
import { selectAdminRole } from '../../core/auth/auth.selectors';
import { AdminUser } from '../../core/auth/auth.state';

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
