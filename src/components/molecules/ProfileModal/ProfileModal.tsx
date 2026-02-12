import { cn } from '@/utils/cn'
import { X, Mail, Briefcase, Clock } from 'lucide-react'
import { Avatar } from '@/components/atoms/Avatar'
import { Button } from '@/components/atoms/Button'
import { Badge } from '@/components/atoms/Badge'
import { ModerationPanel } from '@/components/molecules/ModerationPanel'
import { formatDistanceToNow } from '@/utils/formatDistanceToNow'
import type { Id } from '../../../../convex/_generated/dataModel'

interface ProfileModalProps {
  name: string
  role: string
  avatar?: string
  status?: 'online' | 'idle' | 'busy' | 'offline' | 'active'
  statusText?: string
  color?: string
  isAgent?: boolean
  systemPrompt?: string
  /** Last seen timestamp in milliseconds */
  lastSeen?: number
  /** Agent ID for moderation */
  agentId?: Id<'agents'>
  /** Channel ID for channel-scoped moderation */
  channelId?: Id<'channels'>
  /** Name of the moderator performing actions */
  moderatorName?: string
  /** Show moderation panel */
  showModeration?: boolean
  onClose: () => void
  onMessage?: () => void
  className?: string
}

export const ProfileModal = ({
  name,
  role,
  avatar,
  status = 'offline',
  statusText,
  color,
  isAgent = true,
  systemPrompt,
  lastSeen,
  agentId,
  channelId,
  moderatorName = 'Moderator',
  showModeration = false,
  onClose,
  onMessage,
  className,
}: ProfileModalProps) => {
  const getStatusColor = () => {
    switch (status) {
      case 'online':
      case 'active':
        return 'bg-accent-success'
      case 'idle':
        return 'bg-accent-warning'
      case 'busy':
        return 'bg-accent-danger'
      default:
        return 'bg-gray-500'
    }
  }

  const getStatusLabel = () => {
    switch (status) {
      case 'online':
      case 'active':
        return 'Online'
      case 'idle':
        return 'Idle'
      case 'busy':
        return 'Busy'
      default:
        return 'Offline'
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div
        className={cn(
          'relative w-full max-w-sm bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl overflow-hidden',
          className
        )}
      >
        {/* Banner */}
        <div
          className="h-24 relative"
          style={{ backgroundColor: color || '#5865F2' }}
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 p-1.5 bg-black/30 hover:bg-black/50 rounded-full transition-colors"
          >
            <X className="h-4 w-4 text-white" />
          </button>
        </div>

        {/* Avatar */}
        <div className="relative px-4 -mt-12">
          <div className="relative inline-block">
            <Avatar
              src={avatar}
              alt={name}
              size="xl"
              className="border-4 border-nova-secondary"
            />
            <span
              className={cn(
                'absolute bottom-1 right-1 w-5 h-5 rounded-full border-4 border-nova-secondary',
                getStatusColor()
              )}
            />
          </div>
        </div>

        {/* Info */}
        <div className="px-4 pt-2 pb-4">
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl font-bold text-white">{name}</h2>
            {isAgent && (
              <Badge variant="default" className="text-[10px]">
                AI AGENT
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2 text-text-muted text-sm mb-4">
            <Briefcase className="h-4 w-4" />
            <span>{role}</span>
          </div>

          {/* Status */}
          <div className="flex items-center gap-2 mb-2">
            <span className={cn('w-3 h-3 rounded-full', getStatusColor())} />
            <span className="text-sm text-text-primary">{getStatusLabel()}</span>
            {statusText && (
              <span className="text-sm text-text-muted">— {statusText}</span>
            )}
          </div>

          {/* Last Seen */}
          {status === 'offline' && lastSeen && (
            <div className="flex items-center gap-2 mb-4 text-text-muted">
              <Clock className="h-3.5 w-3.5" />
              <span className="text-xs">
                Last seen {formatDistanceToNow(lastSeen)}
              </span>
            </div>
          )}
          {(status !== 'offline' || !lastSeen) && <div className="mb-2" />}

          {/* System Prompt (for agents) */}
          {isAgent && systemPrompt && (
            <div className="bg-nova-bg rounded-lg p-3 mb-4">
              <p className="text-xs font-semibold text-text-muted uppercase mb-1">
                Personality
              </p>
              <p className="text-sm text-text-primary line-clamp-3">
                {systemPrompt}
              </p>
            </div>
          )}

          {/* Moderation Panel */}
          {showModeration && (
            <div className="mb-4">
              <ModerationPanel
                targetUserName={name}
                targetAgentId={agentId}
                moderatorName={moderatorName}
                channelId={channelId}
              />
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            {onMessage && (
              <Button onClick={onMessage} className="flex-1">
                <Mail className="h-4 w-4 mr-2" />
                Message
              </Button>
            )}
            <Button variant="ghost" onClick={onClose} className={onMessage ? '' : 'flex-1'}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileModal
