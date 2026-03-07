import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

/**
 * Log Session interface representing an active log stream
 */
export interface LogSession {
  id: string;
  resourceId: string;
  resourceName: string;
  namespace: string;
  type: 'database' | 'app' | 'pod' | 'container';
  podName?: string;
  createdAt: Date;
}

/**
 * Log Panel State
 */
export interface LogPanelState {
  isOpen: boolean;
  activeSessionId: string | null;
  sessions: LogSession[];
  height: number; // Percentage of viewport height (15-85)
  isStreaming: boolean;
  connectionStatus: 'connected' | 'disconnected' | 'connecting';
}

@Injectable({
  providedIn: 'root'
})
export class LogPanelService {
  private readonly DEFAULT_HEIGHT = 15; // 15% of viewport
  private readonly MIN_HEIGHT = 15;
  private readonly MAX_HEIGHT = 85;

  private stateSubject = new BehaviorSubject<LogPanelState>({
    isOpen: false,
    activeSessionId: null,
    sessions: [],
    height: this.DEFAULT_HEIGHT,
    isStreaming: false,
    connectionStatus: 'disconnected'
  });

  public readonly state$: Observable<LogPanelState> = this.stateSubject.asObservable();

  /**
   * Get current state
   */
  get currentState(): LogPanelState {
    return this.stateSubject.value;
  }

  /**
   * Open a new log session or focus existing one
   */
  openLogSession(resource: {
    resourceId: string;
    resourceName: string;
    namespace: string;
    type: 'database' | 'app' | 'pod' | 'container';
    podName?: string;
  }): void {
    const currentState = this.currentState;
    
    // Check if session already exists
    const existingSession = currentState.sessions.find(
      s => s.resourceId === resource.resourceId && s.namespace === resource.namespace
    );

    if (existingSession) {
      // Focus existing session
      this.updateState({
        isOpen: true,
        activeSessionId: existingSession.id
      });
    } else {
      // Create new session
      const newSession: LogSession = {
        id: this.generateSessionId(),
        resourceId: resource.resourceId,
        resourceName: resource.resourceName,
        namespace: resource.namespace,
        type: resource.type,
        podName: resource.podName,
        createdAt: new Date()
      };

      this.updateState({
        isOpen: true,
        activeSessionId: newSession.id,
        sessions: [...currentState.sessions, newSession]
      });
    }
  }

  /**
   * Close a specific log session
   */
  closeSession(sessionId: string): void {
    const currentState = this.currentState;
    const remainingSessions = currentState.sessions.filter(s => s.id !== sessionId);
    
    let newActiveId: string | null = null;
    let shouldClose = false;

    if (remainingSessions.length === 0) {
      shouldClose = true;
    } else {
      // If closing active session, activate another one
      if (currentState.activeSessionId === sessionId) {
        newActiveId = remainingSessions[remainingSessions.length - 1].id;
      } else {
        newActiveId = currentState.activeSessionId;
      }
    }

    this.updateState({
      sessions: remainingSessions,
      activeSessionId: newActiveId,
      isOpen: !shouldClose
    });
  }

  /**
   * Set active session
   */
  setActiveSession(sessionId: string): void {
    const currentState = this.currentState;
    const sessionExists = currentState.sessions.some(s => s.id === sessionId);
    
    if (sessionExists) {
      this.updateState({
        activeSessionId: sessionId
      });
    }
  }

  /**
   * Close the entire panel
   */
  closePanel(): void {
    this.updateState({
      isOpen: false,
      activeSessionId: null
    });
  }

  /**
   * Update panel height
   */
  setHeight(height: number): void {
    const clampedHeight = Math.max(this.MIN_HEIGHT, Math.min(this.MAX_HEIGHT, height));
    this.updateState({
      height: clampedHeight
    });
  }

  /**
   * Set streaming status
   */
  setStreaming(isStreaming: boolean): void {
    this.updateState({
      isStreaming
    });
  }

  /**
   * Set connection status
   */
  setConnectionStatus(status: 'connected' | 'disconnected' | 'connecting'): void {
    this.updateState({
      connectionStatus: status
    });
  }

  /**
   * Get active session
   */
  getActiveSession(): LogSession | null {
    const state = this.currentState;
    if (!state.activeSessionId) return null;
    return state.sessions.find(s => s.id === state.activeSessionId) || null;
  }

  /**
   * Update state helper
   */
  private updateState(partial: Partial<LogPanelState>): void {
    this.stateSubject.next({
      ...this.currentState,
      ...partial
    });
  }

  /**
   * Generate unique session ID
   */
  private generateSessionId(): string {
    return `log-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
