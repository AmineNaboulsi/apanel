/**
 * Database provisioning models and enums
 */

/**
 * Database type enum
 */
export enum DatabaseType {
  MYSQL = 'MYSQL',
  POSTGRES = 'POSTGRES'
}

/**
 * Database provisioning request payload
 */
export interface DatabaseProvisionRequest {
  name: string;
  type: DatabaseType;
  version: string;
  database_name: string;
  username: string;
  password: string;
  storage_size: string;
  cpu_request: string;
  cpu_limit: string;
  memory_request: string;
  memory_limit: string;
  status_message?: string;
}

/**
 * Database provisioning response
 */
export interface DatabaseProvisionResponse {
  id?: string;
  reference?: string;
  name: string;
  type: DatabaseType;
  version: string;
  status?: 'provisioning' | 'active' | 'failed' | 'deleting';
  status_message?: string;
  createdAt?: string;
  updatedAt?: string | null;
  created_at?: string;
  connection_string?: string;
  database_name?: string;
  username?: string;
  password?: string;
  host?: string;
  port?: number;
  node_port?: number;
  storage_size?: string;
  cpu_request?: string;
  cpu_limit?: string;
  memory_request?: string;
  memory_limit?: string;
}

/**
 * Database type configuration
 */
export interface DatabaseTypeConfig {
  type: DatabaseType;
  displayName: string;
  description: string;
  logo: string; // Can be emoji or image path
  imagePath?: string; // Path to image asset
  defaultVersion: string;
  availableVersions: string[];
}

/**
 * Password strength level
 */
export enum PasswordStrength {
  WEAK = 'weak',
  FAIR = 'fair',
  GOOD = 'good',
  STRONG = 'strong',
  VERY_STRONG = 'very_strong'
}

/**
 * Password strength result
 */
export interface PasswordStrengthResult {
  strength: PasswordStrength;
  score: number; // 0-100
  feedback: string[];
}
