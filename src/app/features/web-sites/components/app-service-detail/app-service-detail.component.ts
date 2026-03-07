import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil, interval } from 'rxjs';
import { ProjectsApiService } from '../../../../services/api/projects-api.service';
import { ProjectSummaryResponseDto } from '../../../../services/models/api.models';
import { LoadingSpinnerComponent } from '../../../../components/loading-spinner/loading-spinner.component';
import { LogPanelService } from '../../../../services/logs/log-panel.service';
import { HasRoleDirective } from '../../../../directives/has-role.directive';

@Component({
  selector: 'app-app-service-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent, HasRoleDirective],
  templateUrl: './app-service-detail.component.html',
  styleUrl: './app-service-detail.component.css'
})
export class AppServiceDetailComponent implements OnInit, OnDestroy {
  project: ProjectSummaryResponseDto | null = null;
  loading = false;
  error: string | null = null;
  activeTab: 'overview' | 'metrics' | 'logs' | 'environment' = 'overview';
  logs: string[] = [];
  logsLoading = false;
  logsError: string | null = null;
  private destroy$ = new Subject<void>();
  private logsPollingInterval?: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private projectsApi: ProjectsApiService,
    private logPanelService: LogPanelService
  ) {}

  ngOnInit(): void {
    const ref = this.route.snapshot.paramMap.get('ref');
    if (ref) {
      this.loadProject(ref);
    } else {
      this.error = 'Application service reference not found';
    }
  }

  ngOnDestroy(): void {
    this.stopLogsPolling();
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProject(ref: string): void {
    this.loading = true;
    this.error = null;

    this.projectsApi.getProject(ref)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response && response.data) {
            this.project = response.data;
          } else {
            this.error = 'Application service not found';
          }
          this.loading = false;
        },
        error: (err) => {
          console.error('Error loading application service:', err);
          this.error = err.error?.message || 'Failed to load application service';
          this.loading = false;
        }
      });
  }

  setActiveTab(tab: 'overview' | 'metrics' | 'logs' | 'environment'): void {
    this.activeTab = tab;
    if (tab === 'logs' && this.project) {
      this.loadLogs();
    } else if (tab !== 'logs') {
      this.stopLogsPolling();
    }
  }

  openLogs(): void {
    if (!this.project) return;
    
    const projectId = this.project.reference || this.project.id?.toString();
    if (!projectId) {
      console.error('Project reference is missing');
      return;
    }
    
    this.logPanelService.openLogSession({
      resourceId: projectId,
      resourceName: this.project.name,
      namespace: 'default',
      type: 'app',
      podName: this.project.name
    });
  }

  restartService(): void {
    // TODO: Implement restart
    console.log('Restart service:', this.project?.name);
  }

  stopService(): void {
    // TODO: Implement stop
    console.log('Stop service:', this.project?.name);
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

  getDisplayStatus(status: string | undefined): string {
    if (status) {
      return status.charAt(0).toUpperCase() + status.slice(1);
    }
    return 'Active';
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

  getDeploymentModeDisplayName(mode: string | undefined): string {
    if (!mode) return 'Unknown';
    if (mode === 'DOCKER_IMAGE') return 'Docker Image';
    if (mode === 'GITHUB_BUILD') return 'GitHub Build';
    return mode;
  }

  getDeploymentModeIcon(mode: string | undefined): string {
    if (mode === 'DOCKER_IMAGE') return '🐳';
    if (mode === 'GITHUB_BUILD') return '🔨';
    return '📦';
  }

  loadLogs(): void {
    if (!this.project?.reference) return;

    this.logsLoading = true;
    this.logsError = null;

    this.projectsApi.getProjectLogs(this.project.reference, 100)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (logText: string) => {
          this.logsLoading = false;
          // Split logs by newline and filter empty lines
          this.logs = logText
            .split('\n')
            .filter(line => line.trim().length > 0);
          
          // Start polling for new logs
          this.startLogsPolling();
        },
        error: (error) => {
          console.error('Error loading logs:', error);
          this.logsLoading = false;
          this.logsError = error.error?.message || 'Failed to load logs';
          this.logs = [];
        }
      });
  }

  private startLogsPolling(): void {
    this.stopLogsPolling();
    if (!this.project?.reference) return;

    // Poll every 3 seconds for new logs
    this.logsPollingInterval = setInterval(() => {
      this.projectsApi.getProjectLogs(this.project!.reference, 100)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (logText: string) => {
            const newLogs = logText
              .split('\n')
              .filter(line => line.trim().length > 0);
            
            if (newLogs.length !== this.logs.length) {
              this.logs = newLogs;
            }
          },
          error: (error) => {
            console.error('Error polling logs:', error);
          }
        });
    }, 3000);
  }

  private stopLogsPolling(): void {
    if (this.logsPollingInterval) {
      clearInterval(this.logsPollingInterval);
      this.logsPollingInterval = undefined;
    }
  }
}
