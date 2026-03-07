import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ProjectsApiService } from '../../services/api/projects-api.service';
import { RedisService, RedisMessage } from '../../services/api/redis.service';
import { ProjectSummaryResponseDto, PagedRequestProjectFilter } from '../../services/models/api.models';
import { Subject, takeUntil } from 'rxjs';
import { LoadingSpinnerComponent } from '../../components/loading-spinner/loading-spinner.component';
import { LogPanelService } from '../../services/logs/log-panel.service';
import { HasRoleDirective } from '../../directives/has-role.directive';

@Component({
  selector: 'app-web-sites',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LoadingSpinnerComponent, HasRoleDirective],
  templateUrl: './web-sites.component.html',
  styleUrl: './web-sites.component.css'
})
export class WebSitesComponent implements OnInit, OnDestroy {
  projects: ProjectSummaryResponseDto[] = [];
  loading = false;
  error: string | null = null;
  totalElements = 0;
  currentPage = 0;
  pageSize = 20;
  totalPages = 0;
  
  searchTerm = '';
  deploymentModeFilter: 'DOCKER_IMAGE' | 'GITHUB_BUILD' | '' = '';
  
  redisMessages: RedisMessage[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private projectsApi: ProjectsApiService,
    private redisService: RedisService,
    private logPanelService: LogPanelService
  ) {}

  ngOnInit(): void {
    this.loadProjects();
    this.subscribeToRedis();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.redisService.disconnect();
  }

  loadProjects(): void {
    this.loading = true;
    this.error = null;

    const filter: PagedRequestProjectFilter = {
      page: this.currentPage,
      size: this.pageSize,
      filter: {
        ...(this.searchTerm && { name: this.searchTerm }),
        ...(this.deploymentModeFilter && { docker_image: this.deploymentModeFilter })
      }
    };

    this.projectsApi.searchProjects(filter)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          if (response.data) {
            this.projects = response.data.entities || [];
            this.totalElements = response.data.totalElements || 0;
            this.totalPages = response.data.totalPages || 0;
          } else {
            this.projects = [];
          }
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading projects:', error);
          this.error = error.error?.message || 'Failed to load projects';
          this.projects = [];
          this.loading = false;
        }
      });
  }

  subscribeToRedis(): void {
    this.redisService.subscribe('projects');
    this.redisService.getMessages()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (message) => {
          this.redisMessages.unshift(message);
          if (this.redisMessages.length > 20) {
            this.redisMessages = this.redisMessages.slice(0, 20);
          }
          // Reload projects if message indicates a change
          if (message.channel === 'projects' && message.message?.type === 'project_updated') {
            this.loadProjects();
          }
        },
        error: (err) => {
          console.error('Redis subscription error:', err);
        }
      });
  }

  onSearch(): void {
    this.currentPage = 0;
    this.loadProjects();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadProjects();
  }

  openLogs(project: ProjectSummaryResponseDto): void {
    const projectId = project.reference || project.id?.toString();
    if (!projectId) {
      console.error('Project reference is missing');
      return;
    }
    
    this.logPanelService.openLogSession({
      resourceId: projectId,
      resourceName: project.name,
      namespace: 'default',
      type: 'app',
      podName: project.name
    });
  }

  getDeploymentModeIcon(mode: string): string {
    return mode === 'DOCKER_IMAGE' ? '🐳' : '🔨';
  }

  getDeploymentModeDisplayName(mode: string): string {
    if (mode === 'DOCKER_IMAGE') return 'Docker';
    if (mode === 'GITHUB_BUILD') return 'GitHub Build';
    return mode;
  }

  getStatusColor(status: string | undefined): string {
    if (!status) return 'bg-gray-100 text-gray-800';
    
    const statusLower = status.toLowerCase();
    if (statusLower === 'active' || statusLower === 'running') {
      return 'bg-green-100 text-green-800';
    }
    if (statusLower === 'stopped' || statusLower === 'inactive') {
      return 'bg-red-100 text-red-800';
    }
    if (statusLower === 'failed' || statusLower === 'error') {
      return 'bg-red-100 text-red-800';
    }
    if (statusLower === 'provisioning' || statusLower === 'deleting') {
      return 'bg-orange-100 text-orange-800';
    }
    return 'bg-gray-100 text-gray-800';
  }

  getFormattedDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return 'N/A';
    }
  }

  get hasProjects(): boolean {
    return this.projects.length > 0;
  }

  // Expose Math to template
  Math = Math;
}
