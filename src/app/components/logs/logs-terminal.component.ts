import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, interval } from 'rxjs';
import { LogPanelService, LogSession } from '../../services/logs/log-panel.service';
import { DatabaseService } from '../../features/databases/services/database.service';
import { ProjectsApiService } from '../../services/api/projects-api.service';

@Component({
  selector: 'app-logs-terminal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './logs-terminal.component.html',
  styleUrl: './logs-terminal.component.css'
})
export class LogsTerminalComponent implements OnInit, OnDestroy, AfterViewChecked {
  activeSession: LogSession | null = null;
  isStreaming = false;
  connectionStatus: 'connected' | 'disconnected' | 'connecting' = 'disconnected';
  logs: string[] = [];
  autoScroll = true;
  selectedContainer = 'updater';
  usePreviousContainer = false;
  loading = false;
  showScrollToBottom = false;
  
  @ViewChild('terminalOutput') terminalOutput?: ElementRef<HTMLDivElement>;
  private destroy$ = new Subject<void>();
  private pollingInterval?: any;
  private shouldScroll = false;

  constructor(
    private logPanelService: LogPanelService,
    private databaseService: DatabaseService,
    private projectsApi: ProjectsApiService
  ) {}

  ngOnInit(): void {
    this.logPanelService.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.isStreaming = state.isStreaming;
        this.connectionStatus = state.connectionStatus;
        const newActiveSession = this.logPanelService.getActiveSession();
        
        // If session changed, reload logs
        if (newActiveSession && newActiveSession.id !== this.activeSession?.id) {
          this.activeSession = newActiveSession;
          this.loadLogs();
        } else if (!newActiveSession) {
          this.activeSession = null;
          this.logs = [];
          this.stopPolling();
        }
      });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.terminalOutput) {
      // Only auto-scroll if user is at the bottom (within 50px)
      if (this.isAtBottom()) {
        this.scrollToBottom();
        this.showScrollToBottom = false;
      } else {
        // User has scrolled up, show scroll to bottom button
        this.showScrollToBottom = true;
      }
      this.shouldScroll = false;
    }
  }

  onScroll(): void {
    if (!this.terminalOutput) return;
    
    const element = this.terminalOutput.nativeElement;
    const isAtBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 50;
    
    // Update auto-scroll state based on scroll position
    this.autoScroll = isAtBottom;
    this.showScrollToBottom = !isAtBottom && this.logs.length > 0;
  }

  ngOnDestroy(): void {
    this.stopPolling();
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleFollow(): void {
    this.autoScroll = !this.autoScroll;
    if (this.autoScroll) {
      this.startPolling();
      this.scrollToBottom();
    } else {
      this.stopPolling();
    }
  }

  clearLogs(): void {
    this.logs = [];
  }

  downloadLogs(): void {
    if (!this.activeSession) return;
    
    const content = this.logs.join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.activeSession.resourceName}-logs.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  scrollToTop(): void {
    const terminal = document.querySelector('.logs-terminal-output');
    if (terminal) {
      terminal.scrollTop = 0;
    }
  }

  private loadLogs(): void {
    if (!this.activeSession) {
      this.logs = [];
      return;
    }

    this.loading = true;
    this.logPanelService.setConnectionStatus('connecting');

    const resourceId = this.activeSession.resourceId;
    let logsObservable;

    if (this.activeSession.type === 'database') {
      logsObservable = this.databaseService.getDatabaseLogs(resourceId, 100);
    } else if (this.activeSession.type === 'app') {
      logsObservable = this.projectsApi.getProjectLogs(resourceId, 100);
    } else {
      this.logs = [];
      this.loading = false;
      return;
    }

    logsObservable
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (logText: string) => {
          this.loading = false;
          this.logPanelService.setConnectionStatus('connected');
          this.logPanelService.setStreaming(true);

          // Split logs by newline and filter empty lines
          const newLogs = logText
            .split('\n')
            .filter(line => line.trim().length > 0);

          if (newLogs.length > 0) {
            this.logs = newLogs;
            // Always scroll to bottom on initial load
            setTimeout(() => {
              this.scrollToBottom();
              this.showScrollToBottom = false;
            }, 0);
          } else {
            this.logs = [];
          }

          // Start polling for new logs
          this.startPolling();
        },
        error: (error) => {
          console.error('Error loading logs:', error);
          this.loading = false;
          this.logPanelService.setConnectionStatus('disconnected');
          this.logPanelService.setStreaming(false);
          this.logs = [];
        }
      });
  }

  private startPolling(): void {
    this.stopPolling();
    // Poll every 2 seconds for new logs
    this.pollingInterval = setInterval(() => {
      if (!this.activeSession) return;

      const resourceId = this.activeSession.resourceId;
      let logsObservable;

      if (this.activeSession.type === 'database') {
        logsObservable = this.databaseService.getDatabaseLogs(resourceId, 100);
      } else if (this.activeSession.type === 'app') {
        logsObservable = this.projectsApi.getProjectLogs(resourceId, 100);
      } else {
        return;
      }

      logsObservable
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (logText: string) => {
            const newLogs = logText
              .split('\n')
              .filter(line => line.trim().length > 0);
            
            if (newLogs.length !== this.logs.length) {
              this.logs = newLogs;
              // Only trigger scroll check if user is at bottom
              if (this.isAtBottom()) {
                this.shouldScroll = true;
              } else {
                // User has scrolled up, show button
                this.showScrollToBottom = true;
              }
            }
          },
          error: (error) => {
            console.error('Error polling logs:', error);
          }
        });
    }, 2000);
  }

  private stopPolling(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = undefined;
    }
  }

  scrollToBottom(): void {
    if (this.terminalOutput?.nativeElement) {
      const element = this.terminalOutput.nativeElement;
      element.scrollTop = element.scrollHeight;
      this.autoScroll = true;
      this.showScrollToBottom = false;
    }
  }

  private isAtBottom(): boolean {
    if (!this.terminalOutput?.nativeElement) return true;
    
    const element = this.terminalOutput.nativeElement;
    const threshold = 50; // 50px threshold
    return element.scrollHeight - element.scrollTop - element.clientHeight < threshold;
  }

  getStatusButtonClass(): string {
    switch (this.connectionStatus) {
      case 'connected':
        return 'logs-status-connected';
      case 'connecting':
        return 'logs-status-connecting';
      default:
        return 'logs-status-disconnected';
    }
  }

  getStatusText(): string {
    switch (this.connectionStatus) {
      case 'connected':
        return 'Connected';
      case 'connecting':
        return 'Connecting...';
      default:
        return 'Disconnected';
    }
  }

  trackByIndex(index: number, item: string): number {
    return index;
  }
}
