// API Response Models
export interface ApiResponse<T> {
  data: T;
  timestamp: string;
  status: number;
  message: string;
  errors?: ErrorDetail[];
}

export interface ErrorDetail {
  field?: string;
  message: string;
  rejectedValue?: any;
}

// Environment Variable
export interface EnvironmentVariableDto {
  key: string;
  value: string;
}

// Project Models
export interface ProjectDto {
  id?: number;
  reference?: string;
  createdAt?: string;
  updatedAt?: string;
  name: string;
  description?: string;
  deployment_mode?: 'DOCKER_IMAGE' | 'GITHUB_BUILD';
  docker_image?: string;
  docker_image_tag?: string;
  docker_image_port?: number;
  registry_url?: string;
  registry_username?: string;
  registry_password?: string;
  resource_cpu?: string;
  resource_memory?: string;
  environment_variables?: EnvironmentVariableDto[];
}

export interface PagedRequest<T = any> {
  size?: number;
  page?: number;
  filter?: T;
}

export interface PagedRequestProjectFilter extends PagedRequest<ProjectFilter> {}

export interface ProjectFilter {
  name?: string;
  docker_image?: string;
}
export interface PagedResult<T> {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  entities: T[];
}

export interface ProjectSummaryResponseDto {
  id: number;
  reference: string;
  createdAt: string;
  updatedAt: string;
  name: string;
  description?: string;
  deployment_mode: 'DOCKER_IMAGE' | 'GITHUB_BUILD';
  docker_image?: string;
  registry_username?: string;
  registry_password?: string;
  resource_cpu?: string;
  resource_memory?: string;
  environment_variables?: EnvironmentVariableDto[];
}

export interface PagedResultProjectSummaryResponseDto extends PagedResult<ProjectSummaryResponseDto> {}

// Hosting Server Models
export interface HostingServerDto {
  hostname?: string;
  provider?: 'HOME' | 'AWS' | 'AZURE' | 'GOOGLE_CLOUD' | 'DIGITAL_OCEAN' | 'LINODE' | 'VULTR' | 'ORACLE_CLOUD';
  status?: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'DECOMMISSIONED';
  city?: string;
  country?: string;
  region_code?: string;
  public_ip?: string;
  private_ip?: string;
  name?: string;
}

export interface PagedResultHostingServerDto extends PagedResult<HostingServerDto> {}

// API Response Type Aliases
export type ApiResponseString = ApiResponse<string>;
export type ApiResponsePagedResultProjectSummaryResponseDto = ApiResponse<PagedResultProjectSummaryResponseDto>;
export type ApiResponsePagedResultHostingServerDto = ApiResponse<PagedResultHostingServerDto>;
