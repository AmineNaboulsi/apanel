import { Component, OnInit, OnDestroy, ElementRef, ViewChild, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  selector: 'app-sileo-toaster',
  standalone: true,
  template: '<div #toasterRoot></div>',
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class SileoToasterComponent implements OnInit, OnDestroy {
  @ViewChild('toasterRoot', { static: true }) toasterRoot!: ElementRef<HTMLDivElement>;
  private reactRoot: any = null;

  async ngOnInit() {
    try {
      // Dynamically import React and Sileo to avoid SSR issues
      const React = await import('react');
      const ReactDOM = await import('react-dom/client');
      const { Toaster } = await import('sileo');

      if (this.toasterRoot?.nativeElement) {
        this.reactRoot = ReactDOM.createRoot(this.toasterRoot.nativeElement);
        this.reactRoot.render(React.createElement(Toaster, { 
          position: 'top-right',
          theme: 'dark'
        }));
      }
    } catch (error) {
      console.error('Failed to initialize Sileo Toaster:', error);
    }
  }

  ngOnDestroy() {
    if (this.reactRoot) {
      this.reactRoot.unmount();
      this.reactRoot = null;
    }
  }
}
