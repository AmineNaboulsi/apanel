import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { KeycloakAuthGuard, KeycloakService } from 'keycloak-angular';
import { AuthService } from '../auth.service';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard extends KeycloakAuthGuard {

  constructor(
    protected override router: Router,
    protected keycloak: KeycloakService,
    private authService: AuthService
  ) {
    super(router, keycloak);
  }

  async isAccessAllowed(
    route: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): Promise<boolean | UrlTree> {

    // ── 1. Not authenticated → redirect to Keycloak login ──────────
    if (!this.authenticated) {
      await this.keycloak.login({
        redirectUri: window.location.origin + state.url
      });
      return false;
    }

    // ── 2. Token expired → redirect to login ───────────────────────
    if (this.authService.isTokenExpired()) {
      await this.keycloak.login({
        redirectUri: window.location.origin + state.url
      });
      return false;
    }

    // ── 3. Check route-level role requirements ─────────────────────
    const requiredRoles: string[] = route.data['roles'] || [];

    // No roles configured on this route → allow any authenticated user
    if (requiredRoles.length === 0) {
      return true;
    }

    // User must hold at least one of the required roles
    const hasRequiredRole = this.authService.hasAnyRole(requiredRoles);

    if (!hasRequiredRole) {
      console.warn(
        'Access denied. Required roles:', requiredRoles,
        'User roles:', this.authService.getUserRoles()
      );
      return this.router.createUrlTree(['/403']);
    }

    return true;
  }
}
