import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil, interval } from 'rxjs';
import { ProjectsApiService } from '../../../../services/api/projects-api.service';
import { ProjectSummaryResponseDto } from '../../../../services/models/api.models';
import { LoadingSpinnerComponent } from '../../../../components/loading-spinner/loading-spinner.component';
import { LogPanelService } from '../../../../services/logs/log-panel.service';
import { HasRoleDirective } from '../../../../directives/has-role.directive';
import { NotificationService } from '../../../../services/notification.service';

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
  private notificationService = inject(NotificationService);

  constructor(
    private route: ActivatedRoute,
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

    const projectPromise = new Promise<ProjectSummaryResponseDto>((resolve, reject) => {
      this.projectsApi.getProject(ref)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            if (response && response.data) {
              resolve(response.data);
            } else {
              reject(new Error('Application service not found'));
            }
          },
          error: (err) => {
            console.error('Error loading application service:', err);
            reject(err);
          }
        });
    });

    this.notificationService.promise(projectPromise, {
      loading: {
        title: 'Loading',
        description: 'Fetching application service details...'
      },
      success: (data) => {
        this.project = data;
        this.loading = false;
        return {
          title: 'Loaded',
          description: `Application service "${data.name}" loaded successfully`
        };
      },
      error: (err: unknown) => {
        const error = err as { error?: { message?: string }; message?: string };
        this.error = error?.error?.message || error?.message || 'Failed to load application service';
        this.loading = false;
        return {
          title: 'Error',
          description: this.error
        };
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

  async restartService(): Promise<void> {
    if (!this.project) return;
    
    await this.notificationService.info({
      title: 'Restarting',
      description: `Restarting service "${this.project.name}"...`,
      duration: 2000
    });
    
    // TODO: Implement restart API call
    console.log('Restart service:', this.project.name);
    
    // Example: After API call succeeds
    // await this.notificationService.success({
    //   title: 'Restarted',
    //   description: `Service "${this.project.name}" has been restarted`
    // });
  }

  async stopService(): Promise<void> {
    if (!this.project) return;
    
    await this.notificationService.warning({
      title: 'Stopping',
      description: `Stopping service "${this.project.name}"...`,
      duration: 2000
    });
    
    // TODO: Implement stop API call
    console.log('Stop service:', this.project.name);
    
    // Example: After API call succeeds
    // await this.notificationService.success({
    //   title: 'Stopped',
    //   description: `Service "${this.project.name}" has been stopped`
    // });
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

    const logsPromise = new Promise<string>((resolve, reject) => {
      this.projectsApi.getProjectLogs(this.project!.reference, 100)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (logText: string) => {
            resolve(logText);
          },
          error: (error) => {
            console.error('Error loading logs:', error);
            reject(error);
          }
        });
    });

    this.notificationService.promise(logsPromise, {
      loading: {
        title: 'Loading Logs',
        description: 'Fetching application logs...'
      },
      success: (logText: string) => {
        this.logsLoading = false;
        // Split logs by newline and filter empty lines
        this.logs = logText
          .split('\n')
          .filter(line => line.trim().length > 0);
        
        // Start polling for new logs
        this.startLogsPolling();
        
        return {
          title: 'Logs Loaded',
          description: `Loaded ${this.logs.length} log entries`
        };
      },
      error: (err: unknown) => {
        this.logsLoading = false;
        const error = err as { error?: { message?: string }; message?: string };
        this.logsError = error?.error?.message || error?.message || 'Failed to load logs';
        this.logs = [];
        return {
          title: 'Logs Error',
          description: this.logsError
        };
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
