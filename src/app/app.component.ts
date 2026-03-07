import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SidebarComponent } from "./layout/sidebar/sidebar.component";
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { LogsPanelComponent } from './components/logs/logs-panel.component';
import { SileoToasterComponent } from './components/sileo-toaster/sileo-toaster.component';
import { LogPanelService } from './services/logs/log-panel.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, HeaderComponent, FooterComponent, LogsPanelComponent, SileoToasterComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'hosting';
  logPanelHeight = '0px';
  private destroy$ = new Subject<void>();

  constructor(private logPanelService: LogPanelService) {}

  ngOnInit(): void {
    this.logPanelService.state$
      .pipe(takeUntil(this.destroy$))
      .subscribe(state => {
        // Adjust content margin when panel is open
        if (state.isOpen) {
          this.logPanelHeight = `${state.height}vh`;
        } else {
          this.logPanelHeight = '0px';
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
