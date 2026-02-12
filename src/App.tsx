import '@/styles/globals.css'
import { useState } from 'react'
import { NavigationProvider, useNavigation, useNavigationShortcuts } from '@/contexts/NavigationContext'
import { ToastProvider } from '@/contexts/ToastContext'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { SkipLink } from '@/components/atoms/SkipLink'
import { ServerRail } from '@/components/organisms/ServerRail'
import { Sidebar } from '@/components/organisms/Sidebar'
import { CommandPalette } from '@/components/organisms/CommandPalette'
import { Button } from '@/components/atoms/Button'
import { servers, type ServerId, hasChannelsSidebar } from '@/config/servers'
import type { Id } from '../convex/_generated/dataModel'
import { Menu, Hash } from 'lucide-react'

// Page imports
import { MissionControl } from '@/pages/MissionControl'
import { AgentCodex } from '@/pages/AgentCodex'
import { VoiceRoom } from '@/pages/VoiceRoom'
import { Settings } from '@/pages/Settings'
import { ChannelView } from '@/pages/ChannelView'
import TetrisPage from '@/pages/TetrisPage'
import SystemStatus from '@/pages/SystemStatus'
import DirectMessages from '@/pages/DirectMessages'

function AppContent() {
  const {
    currentServer,
    currentChannel,
    navigateToServer,
    navigateToChannel,
    getCurrentServer,
    isCommandPaletteOpen,
    openCommandPalette,
    closeCommandPalette,
    dmAgentId,
    clearDMAgentId,
  } = useNavigation()

  // Drawer states for mobile
  const [serversDrawerOpen, setServersDrawerOpen] = useState(false)
  const [channelsDrawerOpen, setChannelsDrawerOpen] = useState(false)

  // Enable keyboard shortcuts
  useNavigationShortcuts()

  const server = getCurrentServer()
  const showSidebar = hasChannelsSidebar(currentServer)

  // Transform server config to ServerRail format
  const serverRailData = servers.map(s => ({
    id: s.id,
    name: s.name,
    icon: s.icon,
    color: s.color,
    isActive: s.id === currentServer,
  }))

  // Build sidebar data only if current server has channels
  const sidebarData = (showSidebar && server) ? {
    workspaceName: server.name,
    workspaceIcon: (
      <div 
        className="w-8 h-8 rounded flex items-center justify-center text-white font-bold text-sm"
        style={{ backgroundColor: server.color }}
      >
        <server.icon className="h-4 w-4" />
      </div>
    ),
    channelGroups: server.categories.map(cat => ({
      name: cat.name,
      channels: cat.channels.map(ch => ({
        id: ch.id,
        name: ch.name,
        type: 'text' as const,
        unreadCount: ch.unreadCount,
      })),
    })),
  } : null

  // Get current channel name for header
  const currentChannelName = sidebarData?.channelGroups
    .flatMap(g => g.channels)
    .find(c => c.id === currentChannel)?.name || 'general'

  // Render main content based on server
  const renderMainContent = () => {
    switch (currentServer) {
      case 'mission':
        return <MissionControl />
      case 'channels':
        return <ChannelView selectedChannel={currentChannel || 'general'} />
      case 'agents':
        return <AgentCodex />
      case 'voice':
        return <VoiceRoom />
      case 'settings':
        return <Settings />
      case 'arcade':
        return <TetrisPage />
      case 'status':
        return <SystemStatus />
      case 'dm':
        return <DirectMessages initialAgentId={dmAgentId as Id<"agents"> | undefined} onAgentIdConsumed={clearDMAgentId} />
      default:
        return <MissionControl />
    }
  }

  // Build command palette items - only for servers with channels
  const commandPaletteItems = servers
    .filter(s => s.hasChannels)
    .flatMap(server => 
      server.categories.flatMap(cat =>
        cat.channels.map(ch => ({
          id: `${server.id}-${ch.id}`,
          label: `${server.name} #${ch.name}`,
          icon: <ch.icon className="h-4 w-4" />,
          group: server.name,
          onSelect: () => navigateToChannel(server.id, ch.id),
        }))
      )
    )

  return (
    <div className="flex h-screen bg-nova-bg overflow-hidden">
      {/* Skip Link for keyboard users */}
      <SkipLink targetId="main-content" />

      {/* ============================================
          SERVERS DRAWER (Left) - Discord Style
          ============================================ */}
      
      {/* Desktop: Always visible ServerRail */}
      <div className="hidden md:block shrink-0">
        <ServerRail
          servers={serverRailData}
          activeServerId={currentServer}
          onServerClick={(srv) => navigateToServer(srv.id as ServerId)}
          onHomeClick={() => navigateToServer('mission')}
        />
      </div>

      {/* Mobile: Slide-out Servers Drawer */}
      {serversDrawerOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={() => setServersDrawerOpen(false)}
          />
          {/* Drawer */}
          <div className="fixed left-0 top-0 bottom-0 z-50 md:hidden">
            <ServerRail
              servers={serverRailData}
              activeServerId={currentServer}
              onServerClick={(srv) => {
                navigateToServer(srv.id as ServerId)
                setServersDrawerOpen(false)
              }}
              onHomeClick={() => {
                navigateToServer('mission')
                setServersDrawerOpen(false)
              }}
            />
          </div>
        </>
      )}

      {/* ============================================
          CHANNELS DRAWER (Right side for Discord style) 
          ============================================ */}
      
      {/* Desktop: Always visible Sidebar */}
      {sidebarData && (
        <div className="hidden md:block shrink-0">
          <Sidebar
            workspaceName={sidebarData.workspaceName}
            workspaceIcon={sidebarData.workspaceIcon}
            channelGroups={sidebarData.channelGroups}
            activeChannelId={currentChannel}
            onChannelClick={(channelId) => navigateToChannel(currentServer, channelId)}
            user={{
              name: 'Nova User',
              tag: '@nova',
              avatarSrc: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nova',
              status: 'online',
            }}
          />
        </div>
      )}

      {/* Mobile: Slide-out Channels Drawer */}
      {sidebarData && channelsDrawerOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/60 z-40 md:hidden"
            onClick={() => setChannelsDrawerOpen(false)}
          />
          {/* Drawer - slides from left on mobile (Discord style) */}
          <div className="fixed left-[72px] top-0 bottom-0 z-50 md:hidden">
            <Sidebar
              workspaceName={sidebarData.workspaceName}
              workspaceIcon={sidebarData.workspaceIcon}
              channelGroups={sidebarData.channelGroups}
              activeChannelId={currentChannel}
              onChannelClick={(channelId) => {
                navigateToChannel(currentServer, channelId)
                setChannelsDrawerOpen(false)
              }}
              user={{
                name: 'Nova User',
                tag: '@nova',
                avatarSrc: 'https://api.dicebear.com/7.x/avataaars/svg?seed=nova',
                status: 'online',
              }}
            />
          </div>
        </>
      )}

      {/* ============================================
          MAIN CONTENT AREA
          ============================================ */}
      <main 
        id="main-content" 
        tabIndex={-1} 
        className="flex-1 min-w-0 outline-none overflow-hidden flex flex-col"
      >
        {/* Mobile Header - Discord Style */}
        <header className="md:hidden h-12 bg-nova-secondary border-b border-border-subtle flex items-center px-3 shrink-0">
          {/* Left: Servers drawer toggle */}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setServersDrawerOpen(true)}
            className="mr-2"
            aria-label="Open servers"
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Center: Server name */}
          <div className="flex-1 flex items-center justify-center">
            <span className="font-semibold text-white text-sm">
              {server?.name || 'Nova Command'}
            </span>
          </div>

          {/* Right: Channels drawer toggle (if applicable) */}
          {sidebarData ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setChannelsDrawerOpen(true)}
              className="ml-2 text-xs"
            >
              <Hash className="h-4 w-4 mr-1" />
              {currentChannelName}
            </Button>
          ) : (
            <div className="w-10" /> /* Spacer for alignment */
          )}
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-hidden">
          {renderMainContent()}
        </div>
      </main>

      {/* Command Palette */}
      <CommandPalette
        open={isCommandPaletteOpen}
        onOpenChange={(open) => open ? openCommandPalette() : closeCommandPalette()}
        items={commandPaletteItems}
      />
    </div>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <NavigationProvider>
          <AppContent />
        </NavigationProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}

export default App
