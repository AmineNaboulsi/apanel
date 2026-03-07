/**
 * Hosting server DTOs
 * Generated from Swagger/OpenAPI specification
 */

import { ApiResponse } from './common.dto';

/**
 * Cloud provider enum
 */
export type CloudProvider = 
  | 'HOME' 
  | 'AWS' 
  | 'AZURE' 
  | 'GOOGLE_CLOUD' 
  | 'DIGITAL_OCEAN' 
  | 'LINODE' 
  | 'VULTR' 
  | 'ORACLE_CLOUD';

/**
 * Server status enum
 */
export type ServerStatus = 
  | 'ACTIVE' 
  | 'INACTIVE' 
  | 'MAINTENANCE' 
  | 'DECOMMISSIONED';

/**
 * Hosting server DTO
 */
export interface HostingServerDto {
  hostname?: string;
  provider?: CloudProvider;
  status?: ServerStatus;
  city?: string;
  country?: string;
  region_code?: string;
  public_ip?: string;
  private_ip?: string;
  name?: string;
}

/**
 * Paginated result for hosting servers
 */
export interface PagedResultHostingServerDto {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  entities: HostingServerDto[];
}

/**
 * API Response for paginated hosting server results
 */
export type ApiResponsePagedResultHostingServerDto = ApiResponse<PagedResultHostingServerDto>;
