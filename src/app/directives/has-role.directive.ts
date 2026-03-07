import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  OnDestroy
} from '@angular/core';
import { AuthService } from '../services/auth.service';

/**
 * Structural directive that conditionally renders its host element
 * only when the current user holds at least one of the specified roles.
 *
 * Usage:
 *   <button *appHasRole="['APP_SERVICE_DEPLOY', 'ADMIN']">Deploy</button>
 *
 * Role matching is case-insensitive and the ROLE_ prefix is added
 * automatically if missing (handled by AuthService).
 */
@Directive({
  selector: '[appHasRole]',
  standalone: true
})
export class HasRoleDirective implements OnDestroy {
  private hasView = false;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private authService: AuthService
  ) {}

  @Input()
  set appHasRole(roles: string | string[]) {
    const roleArray = Array.isArray(roles) ? roles : [roles];
    const isAuthorized = this.authService.hasAnyRole(roleArray);

    if (isAuthorized && !this.hasView) {
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
    } else if (!isAuthorized && this.hasView) {
      this.viewContainer.clear();
      this.hasView = false;
    }
  }

  ngOnDestroy(): void {
    this.viewContainer.clear();
  }
}
