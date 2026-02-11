import { cn } from '@/utils/cn'
import { Hash, Lock, Volume2, ChevronDown, Wifi, MicOff, Mic, PhoneOff, Plus } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'

export interface Channel {
  id: string
  name: string
  type: 'text' | 'voice' | 'locked'
  unread?: boolean
  unreadCount?: number // Number of unread messages (grey badge)
  hasAlert?: boolean
  userCount?: number
  activeUsers?: { id: string; name: string; avatar?: string }[]
}

export interface ChannelCategory {
  id: string
  name: string
  categoryName?: string // lowercase name used for Convex categoryId matching
  channels: Channel[]
  collapsed?: boolean
}

export interface ChannelSidebarProps {
  title?: string
  tag?: string
  categories?: ChannelCategory[]
  activeChannelId?: string
  onChannelClick?: (channel: Channel) => void
  onVoiceChannelClick?: (channel: Channel) => void
  onCategoryToggle?: (categoryId: string) => void
  onCreateChannel?: (categoryId: string) => void
  voiceConnected?: boolean
  voiceLatency?: string
  voiceRegion?: string
  onMicToggle?: () => void
  isMuted?: boolean
  onDisconnectVoice?: () => void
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
  onVoiceChannelClick,
  onCategoryToggle,
  onCreateChannel,
  voiceConnected = false,
  voiceLatency = '12ms',
  voiceRegion = 'US-East',
  onMicToggle,
  isMuted = false,
  onDisconnectVoice,
  className,
}: ChannelSidebarProps) => {

  const handleChannelClick = (channel: Channel) => {
    if (channel.type === 'voice' && onVoiceChannelClick) {
      onVoiceChannelClick(channel)
    } else {
      onChannelClick?.(channel)
    }
  }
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
            <div className="flex items-center justify-between px-2 mb-2 group">
              <button
                type="button"
                onClick={() => onCategoryToggle?.(category.id)}
                className="flex items-center gap-1 cursor-pointer flex-1"
              >
                <ChevronDown
                  className={cn(
                    'h-3 w-3 text-text-muted/60 group-hover:text-text-muted transition-all',
                    category.collapsed && '-rotate-90'
                  )}
                />
                <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider group-hover:text-text-primary transition-colors">
                  {category.name}
                </h3>
              </button>
              {onCreateChannel && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    // Use categoryName (lowercase) for Convex matching, fallback to name
                    onCreateChannel(category.categoryName || category.name.toLowerCase())
                  }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 hover:bg-white/10 rounded transition-all"
                  title="Create Channel"
                  aria-label={`Create channel in ${category.name}`}
                >
                  <Plus className="h-3.5 w-3.5 text-text-muted hover:text-white" />
                </button>
              )}
            </div>

            {/* Channel List */}
            {!category.collapsed && (
              <ul className="space-y-0.5">
                {category.channels.map((channel) => (
                  <li key={channel.id}>
                    <button
                      type="button"
                      onClick={() => handleChannelClick(channel)}
                      disabled={channel.type === 'locked'}
                      className={cn(
                        'w-full flex items-center px-2 py-1.5 rounded group transition-colors',
                        channel.type === 'locked'
                          ? 'cursor-not-allowed opacity-60'
                          : 'cursor-pointer',
                        activeChannelId === channel.id
                          ? 'bg-white/5 text-white'
                          : 'text-text-muted hover:bg-white/5 hover:text-white'
                      )}
                      title={channel.type === 'locked' ? 'This channel is locked' : undefined}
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
                        'text-sm font-medium flex-1 text-left',
                        channel.unread && 'text-white font-semibold'
                      )}>{channel.name}</span>

                      {/* Unread count badge (grey number) */}
                      {channel.unreadCount && channel.unreadCount > 0 && !channel.hasAlert && (
                        <span className="min-w-[18px] h-[18px] flex items-center justify-center text-[10px] bg-text-muted/30 text-white px-1 rounded-full font-bold">
                          {channel.unreadCount > 99 ? '99+' : channel.unreadCount}
                        </span>
                      )}

                      {/* Unread dot indicator (when no count) */}
                      {channel.unread && !channel.unreadCount && !channel.hasAlert && (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      )}

                      {/* Alert indicator (priority 1) */}
                      {channel.hasAlert && (
                        <span className="w-2 h-2 rounded-full bg-accent-danger shadow-[0_0_8px_rgba(242,63,66,0.6)] animate-pulse" />
                      )}

                      {/* User count badge for swarms */}
                      {channel.userCount && channel.userCount > 0 && (
                        <span className="text-[10px] bg-accent-primary/20 text-accent-primary px-1.5 py-0.5 rounded-full font-medium">
                          {channel.userCount}
                        </span>
                      )}
                    </button>

                    {/* Active users in voice channel */}
                    {channel.type === 'voice' && channel.activeUsers && channel.activeUsers.length > 0 && (
                      <div className="pl-7 mt-1 flex flex-col gap-1">
                        {channel.activeUsers.map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => handleChannelClick(channel)}
                            className="flex items-center gap-2 w-full hover:bg-white/5 rounded px-1 py-0.5 transition-colors"
                          >
                            <Avatar src={user.avatar} alt={user.name} size="xs" />
                            <span className="text-xs text-text-primary">{user.name}</span>
                            {/* Speaking indicator */}
                            <span className="ml-auto flex gap-0.5 items-end h-3">
                              <span className="w-0.5 bg-accent-success h-1 animate-bounce" style={{ animationDelay: '0ms' }} />
                              <span className="w-0.5 bg-accent-success h-2 animate-bounce" style={{ animationDelay: '150ms' }} />
                              <span className="w-0.5 bg-accent-success h-1.5 animate-bounce" style={{ animationDelay: '300ms' }} />
                            </span>
                          </button>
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
        <div className="flex items-center gap-1">
          <button
            onClick={onMicToggle}
            className={cn(
              'p-1.5 rounded transition-colors',
              isMuted ? 'text-accent-danger hover:bg-accent-danger/20' : 'text-text-muted hover:text-white hover:bg-nova-input'
            )}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          </button>
          {voiceConnected && (
            <button
              onClick={onDisconnectVoice}
              className="p-1.5 text-text-muted hover:text-accent-danger hover:bg-accent-danger/20 rounded transition-colors"
              title="Disconnect"
            >
              <PhoneOff className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  )
}
