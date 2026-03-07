import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * Generic API service that automatically handles all endpoints.
 * Auth token injection is handled exclusively by the authInterceptor —
 * this service only sets Content-Type and x-request-id.
 */
@Injectable({
  providedIn: 'root'
})
export class CoreApiService {
  private http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  /**
   * Generate a unique request ID
   */
  private generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Build headers (Content-Type + x-request-id).
   * Bearer token is injected automatically by the auth interceptor.
   */
  private getHeaders(customHeaders?: Record<string, string>): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'x-request-id': this.generateRequestId(),
      ...customHeaders
    });
  }

  /**
   * Generic GET request
   */
  get<T>(endpoint: string, params?: Record<string, any>): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get<T>(
      `${this.baseUrl}${endpoint}`,
      {
        headers: this.getHeaders(),
        params: httpParams
      }
    );
  }

  /**
   * Generic POST request
   */
  post<TRequest, TResponse>(
    endpoint: string,
    body: TRequest,
    customHeaders?: Record<string, string>
  ): Observable<TResponse> {
    return this.http.post<TResponse>(
      `${this.baseUrl}${endpoint}`,
      body,
      { headers: this.getHeaders(customHeaders) }
    );
  }

  /**
   * Generic PUT request
   */
  put<TRequest, TResponse>(
    endpoint: string,
    body: TRequest,
    customHeaders?: Record<string, string>
  ): Observable<TResponse> {
    return this.http.put<TResponse>(
      `${this.baseUrl}${endpoint}`,
      body,
      { headers: this.getHeaders(customHeaders) }
    );
  }

  /**
   * Generic PATCH request
   */
  patch<TRequest, TResponse>(
    endpoint: string,
    body: TRequest,
    customHeaders?: Record<string, string>
  ): Observable<TResponse> {
    return this.http.patch<TResponse>(
      `${this.baseUrl}${endpoint}`,
      body,
      { headers: this.getHeaders(customHeaders) }
    );
  }

  /**
   * Generic DELETE request
   */
  delete<T>(endpoint: string, params?: Record<string, any>): Observable<T> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.delete<T>(
      `${this.baseUrl}${endpoint}`,
      {
        headers: this.getHeaders(),
        params: httpParams
      }
    );
  }

  /**
   * Health check endpoint
   */
  healthCheck(): Observable<any> {
    return this.get('/health');
  }

  /**
   * Root health check endpoint
   */
  rootHealthCheck(): Observable<any> {
    return this.get('/');
  }

  /**
   * Get text response (for logs, etc.)
   */
  getText(endpoint: string, params?: Record<string, any>): Observable<string> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key] !== null && params[key] !== undefined) {
          httpParams = httpParams.set(key, params[key].toString());
        }
      });
    }

    return this.http.get(
      `${this.baseUrl}${endpoint}`,
      {
        headers: this.getHeaders(),
        params: httpParams,
        responseType: 'text'
      }
    );
  }
}
