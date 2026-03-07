import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  ApiResponse,
  ProjectDto,
  PagedRequestProjectFilter,
  ApiResponsePagedResultProjectSummaryResponseDto,
  ApiResponseString,
  EnvironmentVariableDto
} from '../models/api.models';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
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
   * Create a new project
   */
  createProject(project: ProjectDto): Observable<ApiResponseString> {
    return this.http.post<ApiResponseString>(
      `${this.apiUrl}/api/v1/ui/app-services/`,
      project,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Search projects with filters and pagination
   */
  searchProjects(request: PagedRequestProjectFilter): Observable<ApiResponsePagedResultProjectSummaryResponseDto> {
    return this.http.post<ApiResponsePagedResultProjectSummaryResponseDto>(
      `${this.apiUrl}/api/v1/ui/app-services/search`,
      request,
      { headers: this.getHeaders() }
    );
  }

  /**
   * Setup environment variables for a project
   */
  setupEnvironment(reference: string, envVars: EnvironmentVariableDto[]): Observable<ApiResponseString> {
    return this.http.post<ApiResponseString>(
      `${this.apiUrl}/api/v1/ui/app-services/${reference}/setup-env`,
      envVars,
      { headers: this.getHeaders() }
    );
  }
}
