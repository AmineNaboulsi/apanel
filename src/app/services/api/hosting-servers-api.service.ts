import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CoreApiService } from './core-api.service';
import {
  HostingServerDto,
  PagedRequest,
  ApiResponseString,
  ApiResponsePagedResultHostingServerDto
} from '../models/api.models';

/**
 * Hosting Servers API Service
 * Handles all hosting server-related endpoints
 * Uses CoreApiService for HTTP operations
 */
@Injectable({
  providedIn: 'root'
})
export class HostingServersApiService {
  private readonly endpoint = '/api/v1/ui/hosting-servers';

  constructor(private api: CoreApiService) {}

  /**
   * Create a new hosting server
   * POST /api/v1/external/hosting-servers/
   */
  createHostingServer(server: HostingServerDto): Observable<ApiResponseString> {
    return this.api.post<HostingServerDto, ApiResponseString>(
      `${this.endpoint}/`,
      server
    );
  }

  /**
   * Search hosting servers with pagination
   * POST /api/v1/external/hosting-servers/search
   */
  searchHostingServers(request: PagedRequest): Observable<ApiResponsePagedResultHostingServerDto> {
    return this.api.post<PagedRequest, ApiResponsePagedResultHostingServerDto>(
      `${this.endpoint}/search`,
      request
    );
  }
}
