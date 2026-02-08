import { cn } from '@/utils/cn'
import { Hash, Lock, Volume2, ChevronDown, Wifi, MicOff } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'

export interface Channel {
  id: string
  name: string
  type: 'text' | 'voice' | 'locked'
  unread?: boolean
  hasAlert?: boolean
  userCount?: number
  activeUsers?: { id: string; name: string; avatar?: string }[]
}

export interface ChannelCategory {
  id: string
  name: string
  channels: Channel[]
  collapsed?: boolean
}

export interface ChannelSidebarProps {
  title?: string
  tag?: string
  categories?: ChannelCategory[]
  activeChannelId?: string
  onChannelClick?: (channel: Channel) => void
  onCategoryToggle?: (categoryId: string) => void
  voiceConnected?: boolean
  voiceLatency?: string
  voiceRegion?: string
  className?: string
}

const ChannelIcon = ({ type }: { type: Channel['type'] }) => {
  switch (type) {
    case 'voice':
      return <Volume2 className="h-4 w-4" />
    case 'locked':
      return <Lock className="h-4 w-4" />
    default:
      return <Hash className="h-4 w-4" />
  }
}

export const ChannelSidebar = ({
  title = 'NOVA COMMAND',
  tag = 'Alpha-7',
  categories = [],
  activeChannelId,
  onChannelClick,
  onCategoryToggle,
  voiceConnected = false,
  voiceLatency = '12ms',
  voiceRegion = 'US-East',
  className,
}: ChannelSidebarProps) => {
  return (
    <aside
      className={cn(
        'w-72 bg-nova-secondary/95 border-r border-border-subtle flex flex-col shrink-0',
        className
      )}
    >
      {/* Header */}
      <div className="h-14 border-b border-border-subtle flex items-center px-4 justify-between shadow-sm">
        <h2 className="font-bold text-white tracking-wide text-sm">{title}</h2>
        <span className="text-[10px] text-accent-primary bg-accent-primary/10 border border-accent-primary/20 px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">
          {tag}
        </span>
      </div>

      {/* Channels */}
      <div className="flex-1 overflow-y-auto py-4 px-2">
        {categories.map((category) => (
          <div key={category.id} className="mb-6">
            {/* Category Header */}
            <div
              onClick={() => onCategoryToggle?.(category.id)}
              className="flex items-center justify-between px-2 mb-2 group cursor-pointer"
            >
              <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider group-hover:text-text-primary transition-colors">
                {category.name}
              </h3>
              <ChevronDown
                className={cn(
                  'h-3 w-3 text-text-muted/60 group-hover:text-text-muted transition-all',
                  category.collapsed && '-rotate-90'
                )}
              />
            </div>

            {/* Channel List */}
            {!category.collapsed && (
              <ul className="space-y-0.5">
                {category.channels.map((channel) => (
                  <li key={channel.id}>
                    <a
                      onClick={() => onChannelClick?.(channel)}
                      className={cn(
                        'flex items-center px-2 py-1.5 rounded cursor-pointer group transition-colors',
                        activeChannelId === channel.id
                          ? 'bg-white/5 text-white'
                          : 'text-text-muted hover:bg-white/5 hover:text-white'
                      )}
                    >
                      <span
                        className={cn(
                          'mr-2 transition-colors',
                          activeChannelId === channel.id
                            ? 'text-text-muted'
                            : 'text-text-muted/60 group-hover:text-text-muted'
                        )}
                      >
                        <ChannelIcon type={channel.type} />
                      </span>
                      <span className={cn(
                        'text-sm font-medium flex-1',
                        channel.unread && 'text-white font-semibold'
                      )}>{channel.name}</span>

                      {/* Unread indicator */}
                      {channel.unread && !channel.hasAlert && (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      )}

                      {/* Alert indicator */}
                      {channel.hasAlert && (
                        <span className="w-2 h-2 rounded-full bg-accent-danger shadow-[0_0_8px_rgba(242,63,66,0.6)] animate-pulse" />
                      )}

                      {/* User count badge */}
                      {channel.userCount && channel.userCount > 0 && (
                        <span className="text-[10px] bg-accent-primary/20 text-accent-primary px-1.5 py-0.5 rounded-full font-medium">
                          {channel.userCount}
                        </span>
                      )}
                    </a>

                    {/* Active users in voice channel */}
                    {channel.type === 'voice' && channel.activeUsers && channel.activeUsers.length > 0 && (
                      <div className="pl-7 mt-1 flex flex-col gap-1">
                        {channel.activeUsers.map((user) => (
                          <div key={user.id} className="flex items-center gap-2">
                            <Avatar src={user.avatar} alt={user.name} size="xs" />
                            <span className="text-xs text-text-primary">{user.name}</span>
                            {/* Speaking indicator */}
                            <span className="ml-auto flex gap-0.5 items-end h-3">
                              <span className="w-0.5 bg-accent-success h-1 animate-bounce" style={{ animationDelay: '0ms' }} />
                              <span className="w-0.5 bg-accent-success h-2 animate-bounce" style={{ animationDelay: '150ms' }} />
                              <span className="w-0.5 bg-accent-success h-1.5 animate-bounce" style={{ animationDelay: '300ms' }} />
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {/* Connection Status */}
      <div className="h-12 bg-[#0b0e14] border-t border-border-subtle flex items-center px-3 justify-between">
        <div className="flex items-center gap-2">
          <Wifi className={cn('h-4 w-4', voiceConnected ? 'text-accent-success' : 'text-text-muted')} />
          <div className="flex flex-col">
            <span className={cn('text-xs font-bold', voiceConnected ? 'text-accent-success' : 'text-text-muted')}>
              {voiceConnected ? 'Voice Connected' : 'Voice Disconnected'}
            </span>
            {voiceConnected && (
              <span className="text-[10px] text-text-muted/60 font-mono">
                {voiceLatency} / {voiceRegion}
              </span>
            )}
          </div>
        </div>
        <MicOff className="h-4 w-4 text-text-muted hover:text-white cursor-pointer transition-colors" />
      </div>
    </aside>
  )
}
