import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CoreApiService } from '../../../services/api/core-api.service';
import { DatabaseProvisionRequest, DatabaseProvisionResponse } from '../models/database.model';
import { ApiResponse } from '../../../services/models/api.models';

/**
 * Database service for provisioning and managing databases
 */
@Injectable({
  providedIn: 'root'
})
export class DatabaseService {
  private coreApi = inject(CoreApiService);

  /**
   * Create a new database instance
   */
  createDatabase(payload: DatabaseProvisionRequest): Observable<ApiResponse<DatabaseProvisionResponse>> {
    return this.coreApi.post<DatabaseProvisionRequest, ApiResponse<DatabaseProvisionResponse>>(
      '/api/v1/ui/databases',
      payload
    );
  }

  /**
   * Get database by ID
   */
  getDatabase(id: string): Observable<ApiResponse<DatabaseProvisionResponse>> {
    return this.coreApi.get<ApiResponse<DatabaseProvisionResponse>>(`/api/v1/ui/databases/${id}`);
  }

  /**
   * List all databases
   */
  listDatabases(): Observable<ApiResponse<DatabaseProvisionResponse[]>> {
    return this.coreApi.get<ApiResponse<DatabaseProvisionResponse[]>>('/api/v1/ui/databases');
  }

  /**
   * Delete database by ID
   */
  deleteDatabase(id: string): Observable<ApiResponse<void>> {
    return this.coreApi.delete<ApiResponse<void>>(`/api/v1/ui/databases/${id}`);
  }

  /**
   * Get database logs
   */
  getDatabaseLogs(id: string, tailLines: number = 100): Observable<string> {
    return this.coreApi.getText(`/api/v1/ui/databases/${id}/logs`, { tailLines });
  }

  /**
   * Get database metrics
   */
  getDatabaseMetrics(id: string): Observable<ApiResponse<DatabaseMetrics>> {
    return this.coreApi.get<ApiResponse<DatabaseMetrics>>(`/api/v1/ui/databases/${id}/metrics`);
  }
}

/**
 * Database metrics response
 */
export interface DatabaseMetrics {
  cpuUsage: string; // e.g., "8912295n" (nanocores)
  memoryUsage: string; // e.g., "364972Ki" (kibibytes)
}