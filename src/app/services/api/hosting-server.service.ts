import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ApiResponse,
  HostingServerDto,
  PagedRequest,
  ApiResponsePagedResultHostingServerDto,
  ApiResponseString
} from '../models/api.models';

@Injectable({
  providedIn: 'root'
})
export class HostingServerService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'x-request-id': this.generateRequestId()
    });
  }

  private generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Create a new hosting server
   */
  createHostingServer(server: HostingServerDto): Observable<ApiResponseString> {
    return this.http.post<ApiResponseString>(
      `${this.apiUrl}/api/v1/ui/hosting-servers/`,
      server,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Search hosting servers with pagination
   */
  searchHostingServers(request: PagedRequest): Observable<ApiResponsePagedResultHostingServerDto> {
    return this.http.post<ApiResponsePagedResultHostingServerDto>(
      `${this.apiUrl}/api/v1/ui/hosting-servers/search`,
      request,
      { headers: this.getHeaders() }
    );
  }
}
