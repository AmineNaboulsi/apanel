/**
 * Common DTOs used across the API
 * Generated from Swagger/OpenAPI specification
 */

/**
 * Generic API Response wrapper
 */
export interface ApiResponse<T> {
  data: T;
  timestamp: string;
  status: number;
  message: string;
  errors?: ErrorDetail[];
}

/**
 * Error detail for API responses
 */
export interface ErrorDetail {
  field?: string;
  message: string;
  rejectedValue?: any;
}

/**
 * Generic API Response for string data
 */
export type ApiResponseString = ApiResponse<string>;

/**
 * Generic pagination request
 */
export interface PagedRequest<T = any> {
  size?: number;
  page?: number;
  filter?: T;
}

/**
 * Generic paginated result
 */
export interface PagedResult<T> {
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
  entities: T[];
}
