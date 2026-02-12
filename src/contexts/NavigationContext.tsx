import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import type { ReactNode } from 'react'
import type { ServerId } from '@/config/servers'
import { getDefaultChannel, getServer } from '@/config/servers'

// Route type: server + channel combination
export interface Route {
  serverId: ServerId
  channelId: string
}

// Legacy page type for backward compatibility
export type Page = ServerId

interface NavigationContextValue {
  // Current navigation state
  currentServer: ServerId
  currentChannel: string

  // Legacy: for backward compatibility with old page-based navigation
  currentPage: Page

  // DM navigation state
  dmAgentId: string | null

  // Navigation actions
  navigateToServer: (serverId: ServerId) => void
  navigateToChannel: (serverId: ServerId, channelId: string) => void
  navigate: ((route: Route) => void) & ((page: Page) => void)
  navigateToDM: (agentId: string) => void
  clearDMAgentId: () => void

  // Command palette
  openCommandPalette: () => void
  closeCommandPalette: () => void
  isCommandPaletteOpen: boolean

  // Helpers
  getCurrentServer: () => ReturnType<typeof getServer>
}

const NavigationContext = createContext<NavigationContextValue | null>(null)

export function NavigationProvider({ children }: { children: ReactNode }) {
  // Default to Mission Control server, dashboard channel
  const [currentServer, setCurrentServer] = useState<ServerId>('mission')
  const [currentChannel, setCurrentChannel] = useState<string>('dashboard')
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [dmAgentId, setDMAgentId] = useState<string | null>(null)

  // Navigate to a server (switches to its default channel if applicable)
  const navigateToServer = useCallback((serverId: ServerId) => {
    setCurrentServer(serverId)
    const defaultChannel = getDefaultChannel(serverId)
    setCurrentChannel(defaultChannel || '')
  }, [])

  // Navigate to a specific channel within a server
  const navigateToChannel = useCallback((serverId: ServerId, channelId: string) => {
    setCurrentServer(serverId)
    setCurrentChannel(channelId)
  }, [])

  // Navigate - supports both Route objects (new) and Page strings (legacy)
  const navigate = useCallback((routeOrPage: Route | Page) => {
    if (typeof routeOrPage === 'string') {
      // Legacy: string page ID
      navigateToServer(routeOrPage as ServerId)
    } else {
      // New: Route object
      setCurrentServer(routeOrPage.serverId)
      setCurrentChannel(routeOrPage.channelId)
    }
  }, [navigateToServer])

  const openCommandPalette = useCallback(() => {
    setIsCommandPaletteOpen(true)
  }, [])

  const closeCommandPalette = useCallback(() => {
    setIsCommandPaletteOpen(false)
  }, [])

  // Navigate to DM with a specific agent
  const navigateToDM = useCallback((agentId: string) => {
    setDMAgentId(agentId)
    setCurrentServer('dm')
    setCurrentChannel('')
  }, [])

  // Clear DM agent ID (used after navigation completes)
  const clearDMAgentId = useCallback(() => {
    setDMAgentId(null)
  }, [])

  const getCurrentServer = useCallback(() => {
    return getServer(currentServer)
  }, [currentServer])

  // Update document title when navigation changes
  useEffect(() => {
    const server = getServer(currentServer)
    const channel = server?.categories
      .flatMap(c => c.channels)
      .find(c => c.id === currentChannel)
    
    if (server && channel) {
      document.title = `${server.name} #${channel.name} - Nova Command`
    } else if (server) {
      document.title = `${server.name} - Nova Command`
    }
  }, [currentServer, currentChannel])

  return (
    <NavigationContext.Provider
      value={{
        currentServer,
        currentChannel,
        currentPage: currentServer, // Legacy compatibility
        dmAgentId,
        navigateToServer,
        navigateToChannel,
        navigate: navigate as ((route: Route) => void) & ((page: Page) => void),
        navigateToDM,
        clearDMAgentId,
        openCommandPalette,
        closeCommandPalette,
        isCommandPaletteOpen,
        getCurrentServer,
      }}
    >
      {children}
    </NavigationContext.Provider>
  )
}

export function useNavigation() {
  const context = useContext(NavigationContext)
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider')
  }
  return context
}

// Helper hook for keyboard shortcuts
export function useNavigationShortcuts() {
  const { navigateToServer, openCommandPalette } = useNavigation()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Command palette: Cmd/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        openCommandPalette()
        return
      }

      // Server switching: Cmd/Ctrl + 1-5
      if ((e.metaKey || e.ctrlKey) && e.key >= '1' && e.key <= '5') {
        e.preventDefault()
        const serverIndex = parseInt(e.key) - 1
        const serverIds: ServerId[] = [
          'mission', 'channels', 'agents', 'voice', 'settings'
        ]
        if (serverIds[serverIndex]) {
          navigateToServer(serverIds[serverIndex])
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [navigateToServer, openCommandPalette])
}
