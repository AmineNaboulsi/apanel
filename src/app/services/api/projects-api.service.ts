import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { CoreApiService } from './core-api.service';
import {
  ProjectDto,
  PagedRequestProjectFilter,
  ApiResponseString,
  ApiResponsePagedResultProjectSummaryResponseDto,
  EnvironmentVariableDto,
  ProjectSummaryResponseDto,
  ApiResponse
} from '../models/api.models';

/**
 * Projects API Service
 * Handles all project-related endpoints
 * Uses CoreApiService for HTTP operations
 */
@Injectable({
  providedIn: 'root'
})
export class ProjectsApiService {
  private readonly endpoint = '/api/v1/ui/app-services';

  constructor(private api: CoreApiService) {}

  /**
   * Create a new app service
   * POST /api/v1/ui/app-services/
   */
  createProject(project: ProjectDto): Observable<ApiResponseString> {
    return this.api.post<ProjectDto, ApiResponseString>(
      `${this.endpoint}/`,
      project
    );
  }

  /**
   * Search app services with filters and pagination
   * POST /api/v1/ui/app-services/search
   */
  searchProjects(request: PagedRequestProjectFilter): Observable<ApiResponsePagedResultProjectSummaryResponseDto> {
    return this.api.post<PagedRequestProjectFilter, ApiResponsePagedResultProjectSummaryResponseDto>(
      `${this.endpoint}/search`,
      request
    );
  }

  /**
   * Get app service by reference
   * GET /api/v1/ui/app-services/{reference}
   */
  getProject(reference: string): Observable<ApiResponse<ProjectSummaryResponseDto>> {
    return this.api.get<ApiResponse<ProjectSummaryResponseDto>>(
      `${this.endpoint}/${reference}`
    );
  }

  /**
   * Setup environment variables for an app service
   * POST /api/v1/ui/app-services/{reference}/setup-env
   */
  setupEnvironment(reference: string, envVars: EnvironmentVariableDto[]): Observable<ApiResponseString> {
    return this.api.post<EnvironmentVariableDto[], ApiResponseString>(
      `${this.endpoint}/${reference}/setup-env`,
      envVars
    );
  }

  /**
   * Get app service logs
   * GET /api/v1/ui/app-services/{reference}/logs?tailLines={tailLines}
   */
  getProjectLogs(reference: string, tailLines: number = 100): Observable<string> {
    return this.api.getText(
      `${this.endpoint}/${reference}/logs`,
      { tailLines }
    );
  }
}
