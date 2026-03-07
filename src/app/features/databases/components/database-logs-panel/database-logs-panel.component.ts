import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'success' | 'warning' | 'error';
  message: string;
}

@Component({
  selector: 'app-database-logs-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './database-logs-panel.component.html',
  styleUrl: './database-logs-panel.component.css'
})
export class DatabaseLogsPanelComponent implements OnInit, OnDestroy {
  @Input() logs: LogEntry[] = [];
  @Input() isStreaming = false;
  @Input() autoScroll = true;

  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    // Future: WebSocket connection for real-time logs
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getLogClass(level: string): string {
    const classes: { [key: string]: string } = {
      info: 'log-info',
      success: 'log-success',
      warning: 'log-warning',
      error: 'log-error'
    };
    return classes[level] || 'log-info';
  }

  getLogIcon(level: string): string {
    const icons: { [key: string]: string } = {
      info: 'ℹ️',
      success: '✅',
      warning: '⚠️',
      error: '❌'
    };
    return icons[level] || 'ℹ️';
  }

  clearLogs(): void {
    this.logs = [];
  }

  addLog(level: LogEntry['level'], message: string): void {
    this.logs.push({
      timestamp: new Date().toISOString(),
      level,
      message
    });
  }
}
