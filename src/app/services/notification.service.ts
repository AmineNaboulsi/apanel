import { Injectable } from '@angular/core';

export interface NotificationOptions {
  title?: string;
  description?: string;
  duration?: number | null;
  position?: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right';
  icon?: any;
  styles?: {
    title?: string;
    description?: string;
    badge?: string;
    button?: string;
  };
  fill?: string;
  roundness?: number;
  button?: {
    title: string;
    onClick: () => void;
  };
}

// Default dark mode styling
const DEFAULT_DARK_STYLES = {
  fill: '#171717',
  styles: {
    title: 'text-white!',
    description: 'text-white/75!'
  }
};

function applyDarkMode(options: NotificationOptions): NotificationOptions {
  return {
    ...DEFAULT_DARK_STYLES,
    ...options,
    styles: {
      ...DEFAULT_DARK_STYLES.styles,
      ...options.styles
    }
  };
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private sileo: any = null;

  constructor() {
    // Dynamically load sileo to avoid SSR issues
    this.loadSileo();
  }

  private async loadSileo() {
    try {
      const sileoModule = await import('sileo');
      this.sileo = sileoModule.sileo;
    } catch (error) {
      console.error('Failed to load Sileo:', error);
    }
  }

  private async ensureSileoLoaded(): Promise<void> {
    if (!this.sileo) {
      await this.loadSileo();
    }
    if (!this.sileo) {
      throw new Error('Sileo is not available');
    }
  }

  async show(options: NotificationOptions): Promise<string> {
    await this.ensureSileoLoaded();
    return this.sileo.show(applyDarkMode(options));
  }

  async success(options: NotificationOptions): Promise<string> {
    await this.ensureSileoLoaded();
    return this.sileo.success(applyDarkMode(options));
  }

  async error(options: NotificationOptions): Promise<string> {
    await this.ensureSileoLoaded();
    return this.sileo.error(applyDarkMode(options));
  }

  async warning(options: NotificationOptions): Promise<string> {
    await this.ensureSileoLoaded();
    return this.sileo.warning(applyDarkMode(options));
  }

  async info(options: NotificationOptions): Promise<string> {
    await this.ensureSileoLoaded();
    return this.sileo.info(applyDarkMode(options));
  }

  async action(options: NotificationOptions): Promise<string> {
    await this.ensureSileoLoaded();
    return this.sileo.action(applyDarkMode(options));
  }

  async promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    opts: {
      loading: NotificationOptions;
      success: NotificationOptions | ((data: T) => NotificationOptions);
      error: NotificationOptions | ((err: unknown) => NotificationOptions);
      action?: NotificationOptions | ((data: T) => NotificationOptions);
      position?: NotificationOptions['position'];
    }
  ): Promise<T> {
    await this.ensureSileoLoaded();
    
    // Apply dark mode to all notification options
    const darkOpts = {
      ...opts,
      loading: applyDarkMode(opts.loading),
      success: typeof opts.success === 'function' 
        ? (data: T) => {
            const successFn = opts.success as (data: T) => NotificationOptions;
            return applyDarkMode(successFn(data));
          }
        : applyDarkMode(opts.success),
      error: typeof opts.error === 'function'
        ? (err: unknown) => {
            const errorFn = opts.error as (err: unknown) => NotificationOptions;
            return applyDarkMode(errorFn(err));
          }
        : applyDarkMode(opts.error),
      action: opts.action 
        ? (typeof opts.action === 'function'
          ? (data: T) => {
              const actionFn = opts.action as (data: T) => NotificationOptions;
              return applyDarkMode(actionFn(data));
            }
          : applyDarkMode(opts.action))
        : undefined
    };
    
    return this.sileo.promise(promise, darkOpts);
  }

  async dismiss(id: string): Promise<void> {
    await this.ensureSileoLoaded();
    this.sileo.dismiss(id);
  }

  async clear(position?: NotificationOptions['position']): Promise<void> {
    await this.ensureSileoLoaded();
    this.sileo.clear(position);
  }
}
