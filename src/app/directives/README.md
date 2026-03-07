# Tooltip Directive

A production-ready, lightweight tooltip directive for Angular applications.

## Features

✅ **Hover to show** - Tooltip appears on mouse hover  
✅ **Not-allowed cursor** - Automatically changes cursor to indicate disabled state  
✅ **Disabled styling** - Applies visual feedback to show button is disabled  
✅ **Click prevention** - Prevents click events when tooltip is disabled  
✅ **Smooth animations** - Fade-in/out transitions  
✅ **Auto-positioning** - Keeps tooltip within viewport  
✅ **Multiple positions** - Top, bottom, left, right  
✅ **Standalone** - No dependencies, works with Angular standalone components  

## Installation

The directive is already set up. Just import it in your component.

## Usage

### Basic Example

```typescript
import { TooltipDirective } from '../../directives/tooltip.directive';

@Component({
  selector: 'app-my-component',
  standalone: true,
  imports: [TooltipDirective, /* other imports */],
  // ...
})
```

```html
<button [appTooltip]="'Coming Soon'">
  Advanced Feature
</button>
```

### With Disabled State

```html
<button 
  [appTooltip]="'Coming Soon'"
  [tooltipDisabled]="true"
  class="px-4 py-2 bg-gray-400 text-white rounded">
  Disabled Feature
</button>
```

### With Custom Position

```html
<button 
  [appTooltip]="'Coming Soon'"
  tooltipPosition="bottom"
  [tooltipDisabled]="true">
  Feature Button
</button>
```

### Real-World Example: Coming Soon Button

```html
<button
  type="button"
  [appTooltip]="'Coming Soon'"
  [tooltipDisabled]="true"
  class="px-4 py-2 text-sm font-medium bg-gray-400 text-white rounded-lg
         opacity-60 transition-colors">
  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
          d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path>
  </svg>
  Advanced Settings
</button>
```

## API

### Inputs

| Input | Type | Default | Description |
|------|------|---------|-------------|
| `appTooltip` | `string` | `''` | The tooltip text to display |
| `tooltipPosition` | `'top' \| 'bottom' \| 'left' \| 'right'` | `'top'` | Position of the tooltip relative to the element |
| `tooltipDisabled` | `boolean` | `false` | If true, prevents clicks and shows disabled styling |

### Behavior

- **Hover delay**: Tooltip appears after 300ms to avoid accidental triggers
- **Cursor**: Automatically changes to `not-allowed` when hovering
- **Styling**: Applies `tooltip-disabled` class with opacity and grayscale filter
- **Click prevention**: When `tooltipDisabled` is true, click events are prevented

## Styling

The tooltip uses these CSS classes:
- `.app-tooltip` - Main tooltip container
- `.tooltip-visible` - Applied when tooltip is shown
- `.tooltip-disabled` - Applied to the host element when tooltip is active

You can customize the styles in `tooltip.directive.css`.

## Best Practices

1. **Use for disabled features**: Perfect for "Coming Soon" or temporarily unavailable features
2. **Keep text short**: Tooltips work best with concise messages
3. **Consistent positioning**: Use the same position across similar buttons
4. **Accessibility**: Consider adding `aria-label` for screen readers

```html
<button 
  [appTooltip]="'Coming Soon'"
  [tooltipDisabled]="true"
  aria-label="Advanced settings - Coming soon">
  Settings
</button>
```
