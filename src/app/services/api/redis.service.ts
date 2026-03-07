import { Injectable } from '@angular/core';
import { Observable, Subject, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface RedisMessage {
  channel: string;
  message: any;
  timestamp: number;
}

@Injectable({
  providedIn: 'root'
})
export class RedisService {
  private eventSource: EventSource | null = null;
  private messageSubject = new Subject<RedisMessage>();
  public messages$ = this.messageSubject.asObservable();

  /**
   * Connect to Redis via Server-Sent Events (SSE)
   * This assumes your backend exposes an SSE endpoint for Redis pub/sub
   */
  connect(channel: string = 'default'): void {
    // Close existing connection if any
    this.disconnect();

    // Create SSE connection to backend Redis listener
    // Adjust the URL based on your backend implementation
    const sseUrl = `${environment.apiUrl}/api/v1/redis/subscribe?channel=${channel}`;
    
    this.eventSource = new EventSource(sseUrl);

    this.eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.messageSubject.next({
          channel: data.channel || channel,
          message: data.message || data,
          timestamp: Date.now()
        });
      } catch (error) {
        console.error('Error parsing Redis message:', error);
      }
    };

    this.eventSource.onerror = (error) => {
      console.error('Redis SSE connection error:', error);
      this.messageSubject.error(error);
    };
  }

  /**
   * Disconnect from Redis
   */
  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }

  /**
   * Subscribe to a specific channel
   */
  subscribe(channel: string): void {
    this.connect(channel);
  }

  /**
   * Get messages as Observable
   */
  getMessages(): Observable<RedisMessage> {
    return this.messages$;
  }

  /**
   * Cleanup on service destruction
   */
  ngOnDestroy(): void {
    this.disconnect();
  }
}
