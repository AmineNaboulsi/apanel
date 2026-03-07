import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil, interval } from 'rxjs';
import { DatabaseService, DatabaseMetrics } from '../../services/database.service';
import { DatabaseProvisionResponse } from '../../models/database.model';
import { LoadingSpinnerComponent } from '../../../../components/loading-spinner/loading-spinner.component';
import { LogPanelService } from '../../../../services/logs/log-panel.service';
import { HasRoleDirective } from '../../../../directives/has-role.directive';

@Component({
  selector: 'app-database-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent, HasRoleDirective],
  templateUrl: './database-detail.component.html',
  styleUrl: './database-detail.component.css'
})
export class DatabaseDetailComponent implements OnInit, OnDestroy {
  database: DatabaseProvisionResponse | null = null;
  loading = false;
  error: string | null = null;
  activeTab: 'overview' | 'metrics' | 'logs' | 'backups' = 'overview';
  
  // Metrics data
  cpuMetrics: { time: Date; value: number }[] = [];
  memoryMetrics: { time: Date; value: number }[] = [];
  maxDataPoints = 20; // Keep last 20 data points (100 seconds at 5s intervals)
  
  // Logs data
  logs: string[] = [];
  logsLoading = false;
  autoRefreshLogs = true;
  private destroy$ = new Subject<void>();
  private metricsInterval?: any;
  private logsInterval?: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private databaseService: DatabaseService,
    private logPanelService: LogPanelService
  ) {}

  ngOnInit(): void {
    const ref = this.route.snapshot.paramMap.get('ref');
    if (ref) {
      this.loadDatabase(ref);
    } else {
      this.error = 'Database reference not found';
    }
  }

  ngOnDestroy(): void {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
    }
    if (this.logsInterval) {
      clearInterval(this.logsInterval);
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDatabase(ref: string): void {
    this.loading = true;
    this.error = null;

    this.databaseService.getDatabase(ref)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response && response.data) {
            this.database = response.data;
            // Start metrics polling if metrics tab is active
            if (this.activeTab === 'metrics') {
              this.startMetricsPolling();
            }
            // Start logs polling if logs tab is active
            if (this.activeTab === 'logs') {
              this.startLogsPolling();
            }
          } else {
            this.error = 'Database not found';
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading database:', err);
          this.error = err.error?.message || 'Failed to load database';
          this.loading = false;
        }
      });
  }

  setActiveTab(tab: 'overview' | 'metrics' | 'logs' | 'backups'): void {
    this.activeTab = tab;
    
    // Start/stop metrics polling based on active tab
    if (tab === 'metrics' && this.database) {
      this.startMetricsPolling();
    } else {
      this.stopMetricsPolling();
    }
    
    // Start/stop logs polling based on active tab
    if (tab === 'logs' && this.database) {
      this.startLogsPolling();
    } else {
      this.stopLogsPolling();
    }
  }

  startMetricsPolling(): void {
    if (!this.database) return;
    
    // Clear existing interval
    this.stopMetricsPolling();
    
    // Fetch immediately
    this.fetchMetrics();
    
    // Then fetch every 5 seconds
    this.metricsInterval = setInterval(() => {
      this.fetchMetrics();
    }, 5000);
  }

  stopMetricsPolling(): void {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = undefined;
    }
  }

  fetchMetrics(): void {
    if (!this.database) return;
    
    const databaseId = this.database.reference || this.database.id;
    if (!databaseId) return;

    this.databaseService.getDatabaseMetrics(databaseId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response && response.data) {
            this.addMetricsData(response.data);
          }
        },
        error: (err) => {
          console.error('Error fetching metrics:', err);
        }
      });
  }

  addMetricsData(metrics: DatabaseMetrics): void {
    const now = new Date();
    
    // Parse CPU usage (nanocores to percentage or cores)
    const cpuValue = this.parseCpuUsage(metrics.cpuUsage);
    this.cpuMetrics.push({ time: now, value: cpuValue });
    if (this.cpuMetrics.length > this.maxDataPoints) {
      this.cpuMetrics.shift();
    }
    
    // Parse Memory usage (Ki to MB or percentage)
    const memoryValue = this.parseMemoryUsage(metrics.memoryUsage);
    this.memoryMetrics.push({ time: now, value: memoryValue });
    if (this.memoryMetrics.length > this.maxDataPoints) {
      this.memoryMetrics.shift();
    }
  }

  parseCpuUsage(cpuStr: string): number {
    // Parse nanocores (e.g., "8912295n")
    if (cpuStr.endsWith('n')) {
      const nanocores = parseFloat(cpuStr.replace('n', ''));
      // Convert to millicores (divide by 1,000,000)
      return nanocores / 1000000;
    }
    // Parse millicores (e.g., "500m")
    if (cpuStr.endsWith('m')) {
      return parseFloat(cpuStr.replace('m', ''));
    }
    // Parse cores (e.g., "1" or "0.5")
    return parseFloat(cpuStr) * 1000; // Convert to millicores
  }

  parseMemoryUsage(memoryStr: string): number {
    // Parse kibibytes (e.g., "364972Ki")
    if (memoryStr.endsWith('Ki')) {
      const kibibytes = parseFloat(memoryStr.replace('Ki', ''));
      // Convert to MB
      return kibibytes / 1024;
    }
    // Parse mebibytes (e.g., "512Mi")
    if (memoryStr.endsWith('Mi')) {
      return parseFloat(memoryStr.replace('Mi', ''));
    }
    // Parse gibibytes (e.g., "2Gi")
    if (memoryStr.endsWith('Gi')) {
      const gibibytes = parseFloat(memoryStr.replace('Gi', ''));
      return gibibytes * 1024; // Convert to MB
    }
    // Assume bytes, convert to MB
    return parseFloat(memoryStr) / (1024 * 1024);
  }

  getCpuChartData(): { x: number; y: number }[] {
    return this.cpuMetrics.map((point, index) => ({
      x: index,
      y: point.value
    }));
  }

  getMemoryChartData(): { x: number; y: number }[] {
    return this.memoryMetrics.map((point, index) => ({
      x: index,
      y: point.value
    }));
  }

  getChartMaxY(data: { x: number; y: number }[]): number {
    if (data.length === 0) return 100;
    const max = Math.max(...data.map(d => d.y));
    return Math.ceil(max * 1.2); // Add 20% padding
  }

  getChartMinY(data: { x: number; y: number }[]): number {
    if (data.length === 0) return 0;
    const min = Math.min(...data.map(d => d.y));
    return Math.max(0, Math.floor(min * 0.8)); // Add 20% padding, but not below 0
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }

  getCpuChartPath(): string {
    const data = this.getCpuChartData();
    if (data.length === 0) return '';
    
    const maxY = this.getChartMaxY(data);
    const minY = this.getChartMinY(data);
    const rangeY = maxY - minY || 1;
    const width = 400;
    const height = 200;
    const stepX = data.length > 1 ? width / (data.length - 1) : 0;
    
    // Line path
    let linePath = '';
    data.forEach((point, index) => {
      const x = index * stepX;
      const y = height - ((point.y - minY) / rangeY) * height;
      if (index === 0) {
        linePath += `M ${x} ${y}`;
      } else {
        linePath += ` L ${x} ${y}`;
      }
    });
    
    // Fill path (for gradient)
    let fillPath = linePath;
    if (data.length > 0) {
      const lastX = (data.length - 1) * stepX;
      fillPath += ` L ${lastX} ${height} L 0 ${height} Z`;
    }
    
    return fillPath;
  }

  getCpuChartLinePath(): string {
    const data = this.getCpuChartData();
    if (data.length === 0) return '';
    
    const maxY = this.getChartMaxY(data);
    const minY = this.getChartMinY(data);
    const rangeY = maxY - minY || 1;
    const width = 400;
    const height = 200;
    const stepX = data.length > 1 ? width / (data.length - 1) : 0;
    
    let linePath = '';
    data.forEach((point, index) => {
      const x = index * stepX;
      const y = height - ((point.y - minY) / rangeY) * height;
      if (index === 0) {
        linePath += `M ${x} ${y}`;
      } else {
        linePath += ` L ${x} ${y}`;
      }
    });
    
    return linePath;
  }

  getMemoryChartPath(): string {
    const data = this.getMemoryChartData();
    if (data.length === 0) return '';
    
    const maxY = this.getChartMaxY(data);
    const minY = this.getChartMinY(data);
    const rangeY = maxY - minY || 1;
    const width = 400;
    const height = 200;
    const stepX = data.length > 1 ? width / (data.length - 1) : 0;
    
    // Line path
    let linePath = '';
    data.forEach((point, index) => {
      const x = index * stepX;
      const y = height - ((point.y - minY) / rangeY) * height;
      if (index === 0) {
        linePath += `M ${x} ${y}`;
      } else {
        linePath += ` L ${x} ${y}`;
      }
    });
    
    // Fill path (for gradient)
    let fillPath = linePath;
    if (data.length > 0) {
      const lastX = (data.length - 1) * stepX;
      fillPath += ` L ${lastX} ${height} L 0 ${height} Z`;
    }
    
    return fillPath;
  }

  getMemoryChartLinePath(): string {
    const data = this.getMemoryChartData();
    if (data.length === 0) return '';
    
    const maxY = this.getChartMaxY(data);
    const minY = this.getChartMinY(data);
    const rangeY = maxY - minY || 1;
    const width = 400;
    const height = 200;
    const stepX = data.length > 1 ? width / (data.length - 1) : 0;
    
    let linePath = '';
    data.forEach((point, index) => {
      const x = index * stepX;
      const y = height - ((point.y - minY) / rangeY) * height;
      if (index === 0) {
        linePath += `M ${x} ${y}`;
      } else {
        linePath += ` L ${x} ${y}`;
      }
    });
    
    return linePath;
  }

  openLogs(): void {
    if (!this.database) return;
    
    const databaseId = this.database.reference || this.database.id;
    if (!databaseId) {
      console.error('Database reference is missing');
      return;
    }
    
    this.logPanelService.openLogSession({
      resourceId: databaseId,
      resourceName: this.database.name,
      namespace: 'default',
      type: 'database',
      podName: this.database.name
    });
  }

  restartDatabase(): void {
    // TODO: Implement restart
    console.log('Restart database:', this.database?.name);
  }

  stopDatabase(): void {
    // TODO: Implement stop
    console.log('Stop database:', this.database?.name);
  }


  getStatusColor(status: string | undefined): string {
    if (!status) return 'status-stopped';
    
    const statusLower = status.toLowerCase();
    if (statusLower === 'active' || statusLower === 'running') return 'status-running';
    if (statusLower === 'stopped' || statusLower === 'inactive') return 'status-stopped';
    if (statusLower === 'failed' || statusLower === 'error') return 'status-error';
    if (statusLower === 'provisioning' || statusLower === 'deleting') return 'status-warning';
    return 'status-stopped';
  }

  getDisplayStatus(status: string | undefined, statusMessage?: string): string {
    if (status) {
      return status.charAt(0).toUpperCase() + status.slice(1);
    }
    if (statusMessage) {
      return 'Active';
    }
    return 'Unknown';
  }

  getFormattedDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'N/A';
    }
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

  startLogsPolling(): void {
    if (!this.database) return;
    
    // Clear existing interval
    this.stopLogsPolling();
    
    // Fetch immediately
    this.fetchLogs();
    
    // Then fetch every 5 seconds if auto-refresh is enabled
    if (this.autoRefreshLogs) {
      this.logsInterval = setInterval(() => {
        this.fetchLogs();
      }, 5000);
    }
  }

  stopLogsPolling(): void {
    if (this.logsInterval) {
      clearInterval(this.logsInterval);
      this.logsInterval = undefined;
    }
  }

  fetchLogs(): void {
    if (!this.database) return;
    
    const databaseId = this.database.reference || this.database.id;
    if (!databaseId) return;

    this.logsLoading = true;
    this.databaseService.getDatabaseLogs(databaseId, 200)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (logText) => {
          // Split logs by newlines and filter empty lines
          this.logs = logText.split('\n').filter(line => line.trim().length > 0);
          this.logsLoading = false;
        },
        error: (err) => {
          console.error('Error fetching logs:', err);
          this.logs = [];
          this.logsLoading = false;
        }
      });
  }

  toggleAutoRefresh(): void {
    this.autoRefreshLogs = !this.autoRefreshLogs;
    if (this.autoRefreshLogs && this.activeTab === 'logs') {
      this.startLogsPolling();
    } else {
      this.stopLogsPolling();
    }
  }

  refreshLogs(): void {
    this.fetchLogs();
  }

  clearLogs(): void {
    this.logs = [];
  }
}
