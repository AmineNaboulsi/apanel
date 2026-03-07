import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { LogPanelService, LogSession } from '../../services/logs/log-panel.service';

@Component({
  selector: 'app-logs-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './logs-tabs.component.html',
  styleUrl: './logs-tabs.component.css'
})
export class LogsTabsComponent implements OnInit, OnDestroy {
  sessions: LogSession[] = [];
  activeSessionId: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(private logPanelService: LogPanelService) {}

  ngOnInit(): void {
    this.logPanelService.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.sessions = state.sessions;
        this.activeSessionId = state.activeSessionId;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setActiveSession(sessionId: string): void {
    this.logPanelService.setActiveSession(sessionId);
  }

  closeSession(sessionId: string, event: Event): void {
    event.stopPropagation();
    this.logPanelService.closeSession(sessionId);
  }

  getSessionDisplayName(session: LogSession): string {
    return session.resourceName || session.podName || 'Unknown';
  }

  trackBySessionId(index: number, session: LogSession): string {
    return session.id;
  }
}
