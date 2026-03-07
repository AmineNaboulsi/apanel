import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { LogPanelService, LogPanelState } from '../../services/logs/log-panel.service';
import { LogsTabsComponent } from './logs-tabs.component';
import { LogsTerminalComponent } from './logs-terminal.component';

@Component({
  selector: 'app-logs-panel',
  standalone: true,
  imports: [CommonModule, LogsTabsComponent, LogsTerminalComponent],
  templateUrl: './logs-panel.component.html',
  styleUrl: './logs-panel.component.css'
})
export class LogsPanelComponent implements OnInit, OnDestroy {
  state: LogPanelState = {
    isOpen: false,
    activeSessionId: null,
    sessions: [],
    height: 40,
    isStreaming: false,
    connectionStatus: 'disconnected'
  };

  isResizing = false;
  private destroy$ = new Subject<void>();

  constructor(private logPanelService: LogPanelService) {}

  ngOnInit(): void {
    this.logPanelService.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        this.state = state;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(event: MouseEvent): void {
    if (this.isResizing) {
      const viewportHeight = window.innerHeight;
      const mouseY = event.clientY;
      const heightPercent = ((viewportHeight - mouseY) / viewportHeight) * 100;
      this.logPanelService.setHeight(heightPercent);
    }
  }

  @HostListener('document:mouseup')
  onMouseUp(): void {
    this.isResizing = false;
  }

  startResize(event: MouseEvent): void {
    event.preventDefault();
    this.isResizing = true;
  }

  closePanel(): void {
    this.logPanelService.closePanel();
  }

  getPanelHeight(): string {
    return `${this.state.height}vh`;
  }
}
