import { Injectable } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { from, Observable } from 'rxjs';

// Infer KeycloakProfile type from the return type of loadUserProfile
type KeycloakProfile = Awaited<ReturnType<KeycloakService['loadUserProfile']>>;

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor(private keycloak: KeycloakService) {}

  // ── Role normalization ──────────────────────────────────────────────
  // All role comparisons are case-insensitive and always prefixed with ROLE_
  private normalizeRole(role: string): string {
    const upper = role.toUpperCase().trim();
    return upper.startsWith('ROLE_') ? upper : `ROLE_${upper}`;
  }

  // ── Role accessors ──────────────────────────────────────────────────

  /**
   * Returns the user's roles from realm_access.roles, normalized to
   * uppercase with ROLE_ prefix.
   */
  getUserRoles(): string[] {
    return this.keycloak.getUserRoles(true).map(r => this.normalizeRole(r));
  }

  /**
   * Case-insensitive check whether the current user holds the given role.
   * The role is automatically uppercased and prefixed with ROLE_ if needed.
   */
  hasRole(role: string): boolean {
    const normalizedRole = this.normalizeRole(role);
    return this.getUserRoles().includes(normalizedRole);
  }

  /**
   * Returns true if the user holds at least one of the supplied roles.
   */
  hasAnyRole(roles: string[]): boolean {
    return roles.some(role => this.hasRole(role));
  }

  // ── Authentication helpers ──────────────────────────────────────────

  /** Get user profile */
  getUserProfile(): Observable<KeycloakProfile> {
    return from(this.keycloak.loadUserProfile());
  }

  /** Get username */
  getUsername(): string {
    return this.keycloak.getUsername();
  }

  /** Check if user is logged in */
  isLoggedIn(): boolean {
    return this.keycloak.isLoggedIn();
  }

  /** Login – redirect to Keycloak login page */
  login(): Promise<void> {
    return this.keycloak.login();
  }

  /** Logout */
  logout(): Promise<void> {
    return this.keycloak.logout(window.location.origin);
  }

  /** Get access token */
  getToken(): Promise<string> {
    return this.keycloak.getToken();
  }

  /** Check if token is expired */
  isTokenExpired(): boolean {
    return this.keycloak.isTokenExpired();
  }

  /** Get user ID */
  getUserId(): string | undefined {
    return this.keycloak.getKeycloakInstance().subject;
  }

  /** Get user email */
  async getUserEmail(): Promise<string | undefined> {
    const profile = await this.keycloak.loadUserProfile();
    return profile.email;
  }
}
