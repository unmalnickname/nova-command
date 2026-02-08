import { createContext, useContext, useState, useCallback, type ReactNode, type RefObject } from 'react'

// Types for tracking changes
export interface ChangeRecord {
  id: string
  componentName: string
  filePath?: string
  changeType: 'added' | 'modified' | 'fixed'
  description?: string
  timestamp: number
  previousState?: Record<string, unknown>
  currentState?: Record<string, unknown>
  elementRef?: RefObject<HTMLDivElement | null>
}

interface DevContextType {
  // Settings
  isEnabled: boolean
  setEnabled: (enabled: boolean) => void

  // Change tracking
  changes: ChangeRecord[]
  registerChange: (change: Omit<ChangeRecord, 'id' | 'timestamp'>) => string
  clearChanges: () => void
  removeChange: (id: string) => void

  // Highlight control
  highlightedId: string | null
  setHighlightedId: (id: string | null) => void

  // Navigation
  currentIndex: number
  goToNext: () => void
  goToPrevious: () => void
  goToChange: (id: string) => void

  // Panel visibility
  isPanelOpen: boolean
  togglePanel: () => void
}

const DevContext = createContext<DevContextType | undefined>(undefined)

// Only enable in development
const isDev = import.meta.env.DEV

export function DevProvider({ children }: { children: ReactNode }) {
  const [isEnabled, setEnabledState] = useState(() => {
    if (!isDev) return false
    const stored = localStorage.getItem('nova-dev-overlay')
    return stored === 'true'
  })

  const [changes, setChanges] = useState<ChangeRecord[]>([])
  const [highlightedId, setHighlightedIdState] = useState<string | null>(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)

  const setEnabled = useCallback((enabled: boolean) => {
    setEnabledState(enabled)
    localStorage.setItem('nova-dev-overlay', String(enabled))
  }, [])

  const registerChange = useCallback((change: Omit<ChangeRecord, 'id' | 'timestamp'>) => {
    const id = `change-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
    const record: ChangeRecord = {
      ...change,
      id,
      timestamp: Date.now(),
    }
    setChanges(prev => [...prev, record])
    return id
  }, [])

  const clearChanges = useCallback(() => {
    setChanges([])
    setHighlightedIdState(null)
  }, [])

  const removeChange = useCallback((id: string) => {
    setChanges(prev => prev.filter(c => c.id !== id))
    setHighlightedIdState(current => current === id ? null : current)
  }, [])

  const setHighlightedId = useCallback((id: string | null) => {
    setHighlightedIdState(id)
  }, [])

  // Navigation
  const currentIndex = changes.findIndex(c => c.id === highlightedId)

  const goToChange = useCallback((id: string) => {
    setHighlightedIdState(id)
    // Also open panel if closed
    setIsPanelOpen(true)
  }, [])

  const goToNext = useCallback(() => {
    if (changes.length === 0) return
    const nextIndex = currentIndex < changes.length - 1 ? currentIndex + 1 : 0
    setHighlightedIdState(changes[nextIndex].id)
  }, [changes, currentIndex])

  const goToPrevious = useCallback(() => {
    if (changes.length === 0) return
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : changes.length - 1
    setHighlightedIdState(changes[prevIndex].id)
  }, [changes, currentIndex])

  const togglePanel = useCallback(() => {
    setIsPanelOpen(prev => !prev)
  }, [])

  // Don't render anything extra in production
  if (!isDev) {
    return <>{children}</>
  }

  return (
    <DevContext.Provider
      value={{
        isEnabled,
        setEnabled,
        changes,
        registerChange,
        clearChanges,
        removeChange,
        highlightedId,
        setHighlightedId,
        currentIndex,
        goToNext,
        goToPrevious,
        goToChange,
        isPanelOpen,
        togglePanel,
      }}
    >
      {children}
    </DevContext.Provider>
  )
}

export function useDevOverlay() {
  const context = useContext(DevContext)
  if (!context) {
    // Return no-op functions in production or outside provider
    return {
      isEnabled: false,
      setEnabled: () => {},
      changes: [],
      registerChange: () => '',
      clearChanges: () => {},
      removeChange: () => {},
      highlightedId: null,
      setHighlightedId: () => {},
      currentIndex: -1,
      goToNext: () => {},
      goToPrevious: () => {},
      goToChange: () => {},
      isPanelOpen: false,
      togglePanel: () => {},
    }
  }
  return context
}
