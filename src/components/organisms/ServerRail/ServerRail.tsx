import { cn } from '@/utils/cn'
import { Settings, Plus, Hexagon } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'

export interface Server {
  id: string
  name: string
  icon?: string | LucideIcon
  color?: string
  isActive?: boolean
}

export interface ServerRailProps {
  servers?: Server[]
  activeServerId?: string
  onServerClick?: (server: Server) => void
  onAddServer?: () => void
  onHomeClick?: () => void
  onSettingsClick?: () => void
  onUserClick?: () => void
  className?: string
}

export const ServerRail = ({
  servers = [],
  activeServerId,
  onServerClick,
  onAddServer,
  onHomeClick,
  onSettingsClick,
  onUserClick,
  className,
}: ServerRailProps) => {
  return (
    <nav
      className={cn(
        'w-[72px] flex flex-col items-center py-4 gap-4',
        'bg-[#0b0e14] border-r border-border-subtle z-20 shrink-0',
        className
      )}
    >
      {/* Home / Brand */}
      <div
        onClick={onHomeClick}
        className="size-12 rounded-xl bg-accent-primary flex items-center justify-center shadow-[0_0_15px_rgba(88,101,242,0.5)] cursor-pointer hover:bg-accent-primary/80 transition-colors"
        title="Home"
      >
        <Hexagon className="h-7 w-7 text-white" />
      </div>

      <div className="w-8 h-[1px] bg-white/10 rounded-full" />

      {/* Server List */}
      <div className="flex flex-col gap-3">
        {servers.map((server) => (
          <div key={server.id} className="relative group">
            {/* Active indicator */}
            <div
              className={cn(
                'absolute left-0 top-1/2 -translate-y-1/2 w-1 rounded-r-lg -ml-4 transition-all duration-200',
                activeServerId === server.id
                  ? 'h-8 bg-white opacity-100'
                  : 'h-3 bg-white opacity-0 group-hover:opacity-50 group-hover:h-5'
              )}
            />
            <div
              onClick={() => onServerClick?.(server)}
              className={cn(
                'size-12 transition-all duration-300 flex items-center justify-center cursor-pointer overflow-hidden',
                activeServerId === server.id
                  ? 'rounded-xl'
                  : 'rounded-full bg-nova-secondary hover:rounded-xl'
              )}
              style={{
                backgroundColor: activeServerId === server.id
                  ? server.color || 'var(--accent-primary)'
                  : undefined,
                ['--hover-color' as string]: server.color || 'var(--accent-primary)'
              }}
              onMouseEnter={(e) => {
                if (activeServerId !== server.id) {
                  e.currentTarget.style.backgroundColor = server.color || 'var(--accent-primary)'
                }
              }}
              onMouseLeave={(e) => {
                if (activeServerId !== server.id) {
                  e.currentTarget.style.backgroundColor = ''
                }
              }}
              title={server.name}
            >
              {server.icon ? (
                typeof server.icon === 'string' ? (
                  <img
                    src={server.icon}
                    alt={server.name}
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100"
                  />
                ) : (
                  <server.icon
                    className={cn(
                      'h-6 w-6 transition-colors',
                      activeServerId === server.id
                        ? 'text-white'
                        : 'text-text-muted group-hover:text-white'
                    )}
                  />
                )
              ) : (
                <span className="font-bold text-sm text-text-muted group-hover:text-white">
                  {server.name.slice(0, 2).toUpperCase()}
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Add Server Button */}
        <div
          onClick={onAddServer}
          className="size-12 rounded-full bg-nova-secondary hover:bg-accent-success/20 hover:text-accent-success transition-all duration-300 flex items-center justify-center cursor-pointer text-text-muted border border-dashed border-text-muted/30 hover:border-accent-success/50"
        >
          <Plus className="h-5 w-5" />
        </div>
      </div>

      {/* Bottom Section */}
      <div className="mt-auto flex flex-col gap-4 items-center">
        <div
          onClick={onSettingsClick}
          className="size-10 rounded-full bg-nova-secondary hover:bg-nova-input transition-colors flex items-center justify-center cursor-pointer text-text-muted hover:text-white"
          title="Settings"
        >
          <Settings className="h-5 w-5" />
        </div>
        <Avatar
          src="https://api.dicebear.com/7.x/avataaars/svg?seed=nova"
          alt="User"
          size="md"
          onClick={onUserClick}
          className="cursor-pointer ring-2 ring-transparent hover:ring-accent-primary transition-all"
        />
      </div>
    </nav>
  )
}
