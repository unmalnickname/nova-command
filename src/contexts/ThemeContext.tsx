import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Theme = 'dark' | 'light' | 'system'
type AccentColor = 'nova-blue' | 'cyan' | 'emerald' | 'amber'

interface ThemeContextType {
  theme: Theme
  accentColor: AccentColor
  resolvedTheme: 'dark' | 'light'
  setTheme: (theme: Theme) => void
  setAccentColor: (color: AccentColor) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

const accentColors: Record<AccentColor, { primary: string; rgb: string }> = {
  'nova-blue': { primary: '#5865F2', rgb: '88, 101, 242' },
  'cyan': { primary: '#00e5ff', rgb: '0, 229, 255' },
  'emerald': { primary: '#23a55a', rgb: '35, 165, 90' },
  'amber': { primary: '#FEE75C', rgb: '254, 231, 92' },
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = localStorage.getItem('nova-theme')
    return (stored as Theme) || 'dark'
  })

  const [accentColor, setAccentColorState] = useState<AccentColor>(() => {
    const stored = localStorage.getItem('nova-accent')
    return (stored as AccentColor) || 'nova-blue'
  })

  const [resolvedTheme, setResolvedTheme] = useState<'dark' | 'light'>('dark')

  // Handle system theme preference
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const updateResolvedTheme = () => {
      if (theme === 'system') {
        setResolvedTheme(mediaQuery.matches ? 'dark' : 'light')
      } else {
        setResolvedTheme(theme)
      }
    }

    updateResolvedTheme()
    mediaQuery.addEventListener('change', updateResolvedTheme)
    return () => mediaQuery.removeEventListener('change', updateResolvedTheme)
  }, [theme])

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement

    if (resolvedTheme === 'light') {
      // Light theme colors
      root.style.setProperty('--color-nova-bg', '#f5f5f5')
      root.style.setProperty('--color-nova-secondary', '#ffffff')
      root.style.setProperty('--color-nova-card', '#ffffff')
      root.style.setProperty('--color-nova-input', '#e5e5e5')
      root.style.setProperty('--color-text-primary', '#0f0f0f')
      root.style.setProperty('--color-text-muted', '#666666')
      root.style.setProperty('--color-border-subtle', 'rgba(0, 0, 0, 0.1)')
    } else {
      // Dark theme colors
      root.style.setProperty('--color-nova-bg', '#0f0f0f')
      root.style.setProperty('--color-nova-secondary', '#18191c')
      root.style.setProperty('--color-nova-card', '#1a1a1a')
      root.style.setProperty('--color-nova-input', '#1e1f22')
      root.style.setProperty('--color-text-primary', '#ffffff')
      root.style.setProperty('--color-text-muted', '#b5bac1')
      root.style.setProperty('--color-border-subtle', 'rgba(255, 255, 255, 0.08)')
    }

    // Apply accent color
    const accent = accentColors[accentColor]
    root.style.setProperty('--color-accent-primary', accent.primary)
    root.style.setProperty('--color-accent-primary-rgb', accent.rgb)
  }, [resolvedTheme, accentColor])

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme)
    localStorage.setItem('nova-theme', newTheme)
  }

  const setAccentColor = (color: AccentColor) => {
    setAccentColorState(color)
    localStorage.setItem('nova-accent', color)
  }

  return (
    <ThemeContext.Provider value={{ theme, accentColor, resolvedTheme, setTheme, setAccentColor }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
