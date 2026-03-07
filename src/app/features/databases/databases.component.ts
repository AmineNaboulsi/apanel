import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DatabaseService } from './services/database.service';
import { Subject, takeUntil } from 'rxjs';
import { DatabaseProvisionResponse } from './models/database.model';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';
import { DatabaseEngineCardComponent, DatabaseEngine } from './components/database-engine-card/database-engine-card.component';
import { LogPanelService } from '../../services/logs/log-panel.service';
import { HasRoleDirective } from '../../directives/has-role.directive';

@Component({
  selector: 'app-databases',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoadingSpinnerComponent, DatabaseEngineCardComponent, HasRoleDirective],
  templateUrl: './databases.component.html',
  styleUrl: './databases.component.css'
})
export class DatabasesComponent implements OnInit, OnDestroy {
  databases: DatabaseProvisionResponse[] = [];
  loading = false;
  error: string | null = null;
  private destroy$ = new Subject<void>();

  // Database engines for the supported engines section
  databaseEngines: DatabaseEngine[] = [
    {
      name: 'PostgreSQL',
      type: 'POSTGRES',
      description: 'Store data with strong consistency and integrity.',
      logoPath: 'assets/postgresdb_image.png',
      route: '/databases/create',
      databaseType: 'Relational database',
      versions: ['15']
    },
    {
      name: 'MySQL',
      type: 'MYSQL',
      description: 'Lightweight, fast, and easy-to-use relational system.',
      logoPath: 'assets/mysqldb_image.png',
      route: '/databases/create',
      databaseType: 'Relational database',
      versions: ['8']
    }
  ];

  getFormattedDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return 'N/A';
    }
  }

  viewMetrics(db: DatabaseProvisionResponse): void {
    // TODO: Navigate to metrics page
    console.log('View metrics for:', db.name);
  }

  constructor(
    private databaseService: DatabaseService,
    private logPanelService: LogPanelService
  ) {}

  ngOnInit(): void {
    this.loadDatabases();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDatabases(): void {
    this.loading = true;
    this.error = null;

    this.databaseService.listDatabases()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response && response.data) {
            // Map API response to display format
            this.databases = response.data.map((db: DatabaseProvisionResponse) => ({
              ...db,
              // Ensure status is set based on status_message if status is missing
              status: db.status || (db.status_message ? 'active' : 'provisioning')
            }));
          } else {
            this.databases = [];
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading databases:', err);
          this.error = err.error?.message || 'Failed to load databases';
          this.databases = [];
          this.loading = false;
        }
      });
  }

  openShell(db: DatabaseProvisionResponse): void {
    // Open log session using global log panel service
    // Use reference field (UUID format) for the API endpoint, not the numeric id
    const databaseId = db.reference || db.id;
    if (!databaseId) {
      console.error('Database reference is missing:', db);
      return;
    }
    
    this.logPanelService.openLogSession({
      resourceId: databaseId,
      resourceName: db.name,
      namespace: 'default', // TODO: Get actual namespace from API
      type: 'database',
      podName: db.name // Use database name as pod identifier
    });
  }

  getStatusColor(status: string | undefined): string {
    if (!status) return 'bg-gray-100 text-gray-800';
    
    const statusLower = status.toLowerCase();
    // Green → Running
    if (statusLower === 'active' || statusLower === 'running') {
      return 'bg-green-100 text-green-800';
    }
    // Red → Stopped
    if (statusLower === 'stopped' || statusLower === 'inactive' || statusLower === 'failed' || statusLower === 'error') {
      return 'bg-red-100 text-red-800';
    }
    // Orange → Warning
    if (statusLower === 'provisioning' || statusLower === 'deleting' || statusLower === 'maintenance') {
      return 'bg-orange-100 text-orange-800';
    }
    return 'bg-gray-100 text-gray-800';
  }

  getTypeIcon(type: string | undefined): string {
    if (!type) return '📊';
    
    const icons: { [key: string]: string } = {
      POSTGRES: '🐘',
      MYSQL: '🐬',
      MONGODB: '🍃',
      REDIS: '🔴',
      'SQL Server': '🗄️'
    };
    return icons[type.toUpperCase()] || '📊';
  }

  getTypeImage(type: string | undefined): string | null {
    if (!type) return null;
    
    const images: { [key: string]: string } = {
      MYSQL: 'assets/mysqldb_image.png',
      POSTGRES: 'assets/postgresdb_image.png'
    };
    return images[type.toUpperCase()] || null;
  }

  getDisplayStatus(db: DatabaseProvisionResponse): string {
    if (db.status) {
      return db.status.charAt(0).toUpperCase() + db.status.slice(1);
    }
    if (db.status_message) {
      return 'Active';
    }
    return 'Unknown';
  }

  getStorageSize(db: DatabaseProvisionResponse): string {
    // The API returns storage_size in Kubernetes format (e.g., "10Gi", "256Mi")
    return db.storage_size || 'N/A';
  }

  getTotalConnections(): number {
    // Connections not available in API response, return 0 or calculate from other data
    return 0;
  }

  getTotalSize(): string {
    const total = this.databases.reduce((sum, db) => {
      if (!db.storage_size) return sum;
      
      // Parse Kubernetes size format (e.g., "10Gi", "256Mi")
      const sizeStr = db.storage_size.toLowerCase();
      const size = parseFloat(sizeStr);
      
      if (sizeStr.includes('gi')) {
        return sum + size;
      } else if (sizeStr.includes('mi')) {
        return sum + (size / 1024);
      } else if (sizeStr.includes('ti')) {
        return sum + (size * 1024);
      }
      return sum;
    }, 0);
    return total.toFixed(2);
  }

  getEngineDisplayName(type: string | undefined): string {
    if (!type) return 'Unknown';
    const types: { [key: string]: string } = {
      'POSTGRES': 'PostgreSQL',
      'MYSQL': 'MySQL',
      'MONGODB': 'MongoDB',
      'REDIS': 'Redis'
    };
    return types[type.toUpperCase()] || type;
  }

  getCpuUsage(db: DatabaseProvisionResponse): number {
    // Mock: return random between 20-80%
    // In production, this would come from metrics API
    return Math.floor(Math.random() * 60) + 20;
  }

  getMemoryUsage(db: DatabaseProvisionResponse): number {
    // Mock: return random between 30-70%
    // In production, this would come from metrics API
    return Math.floor(Math.random() * 40) + 30;
  }

  /**
   * Getter to determine if user has database clusters
   * Used for conditional rendering logic
   */
  get hasClusters(): boolean {
    return this.databases.length > 0;
  }
}
