# DevOverlay System

A development-only visual debugging tool that highlights UI changes with animated borders and provides navigation to quickly locate modified components.

---

## Features

| Feature | Description |
|---------|-------------|
| **Animated Glow Border** | Colored border that pulses around changed components |
| **Change Badges** | `NEW`, `MODIFIED`, `FIXED` labels on components |
| **Navigation Panel** | Floating panel listing all changes |
| **Scroll-to-Change** | Click a change to scroll directly to it |
| **Beacon Arrow** | Bouncing arrow points to highlighted component |
| **Before/After Diff** | Optional state comparison tooltip |
| **Dev-Only** | Automatically stripped in production builds |

---

## Quick Start

### 1. Setup (Already done in Nova Command)

```tsx
// main.tsx
import { DevProvider } from './contexts/DevContext'
import { DevPanel } from './components/dev'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <DevProvider>
        <App />
        <DevPanel />
      </DevProvider>
    </ThemeProvider>
  </StrictMode>,
)
```

### 2. Wrap Changed Components

```tsx
import { DevHighlight } from '@/components/dev'

// In your component:
<DevHighlight
  componentName="MyComponent"
  filePath="src/components/MyComponent"
  changeType="added"
  description="New feature description"
>
  <MyComponent {...props} />
</DevHighlight>
```

### 3. Use It

1. Click the **eye icon** (bottom-right corner)
2. Enable **"Show highlights"** checkbox
3. Click items in the list or use **◀ ▶** arrows to navigate

---

## API Reference

### `<DevHighlight>` Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `componentName` | `string` | *required* | Display name for the component |
| `filePath` | `string` | - | Path to source file |
| `changeType` | `'added' \| 'modified' \| 'fixed'` | `'modified'` | Type of change (affects color) |
| `description` | `string` | - | Description shown in tooltip |
| `previousState` | `object` | - | Previous state for diff view |
| `currentState` | `object` | - | Current state for diff view |
| `className` | `string` | - | Additional CSS classes |

### Change Types & Colors

```
added     →  🟢 Green    (#23a55a)  Label: "NEW"
modified  →  🔵 Blue     (#5865F2)  Label: "MODIFIED"
fixed     →  🟡 Yellow   (#FEE75C)  Label: "FIXED"
```

### `useDevOverlay()` Hook

```tsx
const {
  // Settings
  isEnabled,           // boolean - whether highlights are visible
  setEnabled,          // (enabled: boolean) => void

  // Changes
  changes,             // ChangeRecord[] - all registered changes
  registerChange,      // (change) => string - register a new change
  clearChanges,        // () => void - clear all changes
  removeChange,        // (id: string) => void - remove specific change

  // Navigation
  highlightedId,       // string | null - currently highlighted change
  setHighlightedId,    // (id: string | null) => void
  currentIndex,        // number - index in changes array
  goToNext,            // () => void - navigate to next change
  goToPrevious,        // () => void - navigate to previous change
  goToChange,          // (id: string) => void - navigate to specific change

  // Panel
  isPanelOpen,         // boolean - panel visibility
  togglePanel,         // () => void
} = useDevOverlay()
```

---

## Examples

### Basic Usage

```tsx
<DevHighlight
  componentName="UserProfile"
  changeType="added"
  description="New user profile card"
>
  <UserProfile user={user} />
</DevHighlight>
```

### With File Path

```tsx
<DevHighlight
  componentName="SearchBar"
  filePath="src/components/molecules/SearchBar"
  changeType="modified"
  description="Added autocomplete suggestions"
>
  <SearchBar onSearch={handleSearch} />
</DevHighlight>
```

### With Before/After State

```tsx
<DevHighlight
  componentName="PricingCard"
  changeType="fixed"
  description="Fixed discount calculation"
  previousState={{ discount: 0.1, total: 90 }}
  currentState={{ discount: 0.15, total: 85 }}
>
  <PricingCard price={100} discount={0.15} />
</DevHighlight>
```

### Conditional Highlighting (Dev Only)

```tsx
// The component handles this automatically -
// in production, children render without wrapper
<DevHighlight componentName="Header" changeType="modified">
  <Header />  {/* In prod: just <Header /> */}
</DevHighlight>
```

---

## File Structure

```
src/
├── contexts/
│   └── DevContext.tsx       # Context + Provider + Hook
├── components/
│   └── dev/
│       ├── index.ts         # Barrel export
│       ├── DevHighlight.tsx # Wrapper component
│       ├── DevPanel.tsx     # Floating control panel
│       └── README.md        # This file
└── styles/
    └── globals.css          # Animation keyframes
```

---

## Required CSS

Add to your `globals.css`:

```css
/* Spinning border animation for DevHighlight */
@keyframes dev-border-spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.dev-highlight-border {
  animation: dev-border-spin 3s linear infinite;
}

/* Glow pulse for highlighted elements */
@keyframes dev-glow-pulse {
  0%, 100% {
    box-shadow: 0 0 5px rgba(0, 229, 255, 0.3),
                0 0 10px rgba(0, 229, 255, 0.2),
                0 0 15px rgba(0, 229, 255, 0.1);
  }
  50% {
    box-shadow: 0 0 10px rgba(0, 229, 255, 0.5),
                0 0 20px rgba(0, 229, 255, 0.3),
                0 0 30px rgba(0, 229, 255, 0.2);
  }
}

.dev-glow-pulse {
  animation: dev-glow-pulse 2s ease-in-out infinite;
}
```

---

## Dependencies

- `react` >= 18
- `framer-motion` >= 12
- `lucide-react` (for icons)
- Tailwind CSS (for styling)

---

## Copying to Another Project

1. Copy these files:
   ```
   src/contexts/DevContext.tsx
   src/components/dev/DevHighlight.tsx
   src/components/dev/DevPanel.tsx
   src/components/dev/index.ts
   ```

2. Add CSS animations to `globals.css`

3. Wrap your app:
   ```tsx
   <DevProvider>
     <App />
     <DevPanel />
   </DevProvider>
   ```

4. Update import paths as needed (`@/` aliases, etc.)

---

## Tips

- **Only wrap components you want to highlight** - not everything
- **Use descriptive names** - they show in the navigation panel
- **Include file paths** - makes it easy to find the source
- **Add descriptions** - helps understand what changed
- **Remove highlights after review** - click X or "Clear all"

---

## Production Safety

The system is automatically disabled in production:
- `DevProvider` renders only children (no context overhead)
- `DevHighlight` renders only children (no wrapper div)
- `DevPanel` renders nothing
- No localStorage access
- All dev code tree-shaken

---

*Created for Nova Command - AI Fleet Management Platform*
