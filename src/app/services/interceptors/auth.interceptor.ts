import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { from, switchMap, catchError, throwError, of } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const keycloak = inject(KeycloakService);

  // URLs that should NOT receive an auth token
  const excludedUrls = ['/assets/', '/public/', '/auth/'];
  const shouldExclude = excludedUrls.some(url => req.url.includes(url));

  // Get the raw keycloak-js instance directly — avoids keycloak-angular v15
  // wrapper issues when paired with keycloak-js v24
  const kcInstance = keycloak.getKeycloakInstance();

  if (shouldExclude || !kcInstance?.authenticated) {
    return next(req);
  }

  // Refresh the token if it expires within 30 seconds, then attach it
  return from(kcInstance.updateToken(30)).pipe(
    catchError(() => {
      // Refresh failed but the current token may still be valid — try it
      return of(false);
    }),
    switchMap(() => {
      const token = kcInstance.token;

      if (!token) {
        // No token at all — force re-login
        console.warn('[AuthInterceptor] No token available, redirecting to login');
        keycloak.login();
        return throwError(() => new Error('No authentication token available'));
      }

      const authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
          'x-request-id': `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        }
      });
      return next(authReq);
    })
  );
};
