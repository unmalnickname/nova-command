# Nova Command Design System

## CSS Custom Properties

All design tokens are defined in `tokens.css` and use CSS custom properties for runtime theming.

---

## Colors

### Background
| Token | Usage |
|-------|-------|
| `--color-bg-primary` | Main app background |
| `--color-bg-secondary` | Cards, panels |
| `--color-bg-tertiary` | Elevated surfaces |
| `--color-bg-hover` | Hover states |
| `--color-bg-input` | Form inputs |

### Text
| Token | Usage |
|-------|-------|
| `--color-text-primary` | Primary content |
| `--color-text-secondary` | Secondary content |
| `--color-text-muted` | Subtle text |
| `--color-text-inverse` | On dark/accent backgrounds |

### Accents
| Token | Usage |
|-------|-------|
| `--color-accent-primary` | Primary actions, links |
| `--color-accent-success` | Success states |
| `--color-accent-warning` | Warning states |
| `--color-accent-error` | Error states |

---

## Typography

### Font Families
- `--font-sans`: Inter (UI text)
- `--font-mono`: JetBrains Mono (code)

### Font Sizes
| Token | Size |
|-------|------|
| `--text-xs` | 0.75rem |
| `--text-sm` | 0.875rem |
| `--text-base` | 1rem |
| `--text-lg` | 1.125rem |
| `--text-xl` | 1.25rem |
| `--text-2xl` | 1.5rem |
| `--text-3xl` | 1.875rem |

---

## Spacing

Uses 4px base unit:

| Token | Value |
|-------|-------|
| `--space-1` | 0.25rem (4px) |
| `--space-2` | 0.5rem (8px) |
| `--space-3` | 0.75rem (12px) |
| `--space-4` | 1rem (16px) |
| `--space-6` | 1.5rem (24px) |
| `--space-8` | 2rem (32px) |

---

## Z-Index Layers

| Token | Value | Usage |
|-------|-------|-------|
| `--z-dropdown` | 50 | Dropdowns, menus |
| `--z-modal` | 100 | Modals, dialogs |
| `--z-tooltip` | 200 | Tooltips |
| `--z-toast` | 300 | Toast notifications |

---

## Animations

| Token | Duration |
|-------|----------|
| `--duration-fast` | 100ms |
| `--duration-normal` | 200ms |
| `--duration-slow` | 300ms |

### Keyframes
- `skeleton` - Shimmer effect for loading states
- `scale-in` - Scale + fade entrance
- `slide-up` - Slide from bottom

---

## Component Tokens

### Border Radius
| Token | Value |
|-------|-------|
| `--radius-sm` | 0.25rem |
| `--radius-md` | 0.5rem |
| `--radius-lg` | 0.75rem |
| `--radius-full` | 9999px |

### Shadows
| Token | Usage |
|-------|-------|
| `--shadow-sm` | Subtle elevation |
| `--shadow-md` | Cards, dropdowns |
| `--shadow-lg` | Modals, popovers |
| `--shadow-glow` | Focus states |

---

## Tailwind Classes

Design tokens are exposed via Tailwind config:

```jsx
// Background colors
className="bg-nova-bg"       // --color-bg-primary
className="bg-nova-card"     // --color-bg-secondary
className="bg-nova-hover"    // --color-bg-hover

// Text colors
className="text-text-primary"
className="text-text-muted"
className="text-accent-primary"

// Border colors
className="border-border-subtle"
className="border-border-default"
```

---

## Accessibility

### Focus States
All interactive elements use `focus-visible` for keyboard focus:

```css
.focus-ring {
  @apply focus-visible:outline-none
         focus-visible:ring-2
         focus-visible:ring-accent-primary
         focus-visible:ring-offset-2
         focus-visible:ring-offset-nova-bg;
}
```

### Color Contrast
- Primary text on backgrounds: 7:1 minimum
- Secondary text: 4.5:1 minimum
- Interactive elements: Clear visual states

---

## Usage Examples

```jsx
// Using design tokens directly
<div style={{
  backgroundColor: 'var(--color-bg-secondary)',
  padding: 'var(--space-4)',
  borderRadius: 'var(--radius-lg)'
}}>

// Using Tailwind classes (preferred)
<div className="bg-nova-card p-4 rounded-lg">
```
