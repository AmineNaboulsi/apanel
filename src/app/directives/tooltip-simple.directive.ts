/**
 * Simple Tooltip Directive - Lightweight alternative
 * This version uses a simpler approach without component creation
 * 
 * Usage: <button [appTooltipSimple]="'Coming Soon'">Button Text</button>
 */
import { Directive, ElementRef, HostListener, Input, Renderer2, OnDestroy } from '@angular/core';

@Directive({
  selector: '[appTooltipSimple]',
  standalone: true
})
export class TooltipSimpleDirective implements OnDestroy {
  @Input('appTooltipSimple') tooltipText: string = '';
  @Input() tooltipPosition: 'top' | 'bottom' = 'top';
  @Input() tooltipDisabled: boolean = false;

  private tooltipElement: HTMLElement | null = null;
  private showTimeout: any;

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2
  ) {}

  @HostListener('mouseenter', ['$event'])
  onMouseEnter(event: MouseEvent): void {
    if (this.tooltipDisabled || !this.tooltipText) return;

    // Add not-allowed cursor and disabled styling
    this.renderer.setStyle(this.el.nativeElement, 'cursor', 'not-allowed');
    this.renderer.addClass(this.el.nativeElement, 'tooltip-disabled');
    
    // Show tooltip after a small delay
    this.showTimeout = setTimeout(() => {
      this.showTooltip();
    }, 300);
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
    }
    this.hideTooltip();
    this.renderer.removeStyle(this.el.nativeElement, 'cursor');
    this.renderer.removeClass(this.el.nativeElement, 'tooltip-disabled');
  }

  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    if (this.tooltipDisabled) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  private showTooltip(): void {
    if (!this.tooltipText || this.tooltipElement) return;

    // Create tooltip element
    this.tooltipElement = this.renderer.createElement('div');
    this.renderer.addClass(this.tooltipElement, 'simple-tooltip');
    this.renderer.addClass(this.tooltipElement, `tooltip-${this.tooltipPosition}`);
    const text = this.renderer.createText(this.tooltipText);
    this.renderer.appendChild(this.tooltipElement, text);

    // Append to body
    this.renderer.appendChild(document.body, this.tooltipElement);

    // Position tooltip
    this.positionTooltip();

    // Trigger animation
    setTimeout(() => {
      if (this.tooltipElement) {
        this.renderer.addClass(this.tooltipElement, 'tooltip-visible');
      }
    }, 10);
  }

  private hideTooltip(): void {
    if (this.tooltipElement) {
      this.renderer.removeClass(this.tooltipElement, 'tooltip-visible');
      
      setTimeout(() => {
        if (this.tooltipElement && this.tooltipElement.parentNode) {
          this.renderer.removeChild(document.body, this.tooltipElement);
        }
        this.tooltipElement = null;
      }, 150);
    }
  }

  private positionTooltip(): void {
    if (!this.tooltipElement) return;

    const hostRect = this.el.nativeElement.getBoundingClientRect();
    const tooltipRect = this.tooltipElement.getBoundingClientRect();
    const scrollY = window.scrollY || window.pageYOffset;
    const scrollX = window.scrollX || window.pageXOffset;

    let top = 0;
    let left = 0;

    if (this.tooltipPosition === 'top') {
      top = hostRect.top + scrollY - tooltipRect.height - 8;
      left = hostRect.left + scrollX + (hostRect.width / 2) - (tooltipRect.width / 2);
    } else {
      top = hostRect.bottom + scrollY + 8;
      left = hostRect.left + scrollX + (hostRect.width / 2) - (tooltipRect.width / 2);
    }

    // Keep within viewport
    const padding = 8;
    if (left < padding) left = padding;
    if (left + tooltipRect.width > window.innerWidth - padding) {
      left = window.innerWidth - tooltipRect.width - padding;
    }

    this.renderer.setStyle(this.tooltipElement, 'position', 'absolute');
    this.renderer.setStyle(this.tooltipElement, 'top', `${top}px`);
    this.renderer.setStyle(this.tooltipElement, 'left', `${left}px`);
    this.renderer.setStyle(this.tooltipElement, 'z-index', '10000');
  }

  ngOnDestroy(): void {
    this.hideTooltip();
    if (this.showTimeout) {
      clearTimeout(this.showTimeout);
    }
  }
}
