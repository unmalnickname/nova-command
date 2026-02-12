import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { X, Shield, AlertTriangle, VolumeX, Clock, LogOut, Ban } from 'lucide-react'
import {
  useModerationHistory,
  getRelativeTime,
  type ActionType,
} from '@/features/moderation/hooks'

interface ModerationHistoryProps {
  targetUserName: string
  onClose: () => void
}

const ActionIcon = ({ action }: { action: ActionType }) => {
  const iconClass = 'h-4 w-4'
  switch (action) {
    case 'warn':
      return <AlertTriangle className={cn(iconClass, 'text-accent-warning')} />
    case 'mute':
      return <VolumeX className={cn(iconClass, 'text-accent-primary')} />
    case 'timeout':
      return <Clock className={cn(iconClass, 'text-accent-primary')} />
    case 'kick':
      return <LogOut className={cn(iconClass, 'text-orange-400')} />
    case 'ban':
      return <Ban className={cn(iconClass, 'text-accent-danger')} />
    default:
      return <Shield className={cn(iconClass, 'text-text-muted')} />
  }
}

const formatDuration = (seconds: number): string => {
  if (seconds < 60) return `${seconds}s`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`
  return `${Math.floor(seconds / 86400)}d`
}

export const ModerationHistory = ({
  targetUserName,
  onClose,
}: ModerationHistoryProps) => {
  const { actions, isLoading } = useModerationHistory(targetUserName)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle flex-shrink-0">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-accent-primary" />
            <h2 className="text-lg font-semibold text-white">Moderation History</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-nova-hover rounded transition-colors"
          >
            <X className="h-4 w-4 text-text-muted" />
          </button>
        </div>

        {/* Subheader */}
        <div className="px-4 py-2 border-b border-border-subtle bg-nova-bg/50 flex-shrink-0">
          <p className="text-sm text-text-secondary">
            History for <span className="text-white font-medium">{targetUserName}</span>
          </p>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin h-6 w-6 border-2 border-accent-primary border-t-transparent rounded-full" />
            </div>
          ) : actions.length === 0 ? (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 text-text-muted mx-auto mb-3" />
              <p className="text-text-secondary">No moderation history</p>
              <p className="text-text-muted text-sm mt-1">
                This user has a clean record
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {actions.map((action) => (
                <div
                  key={action._id}
                  className="flex gap-3 p-3 bg-nova-bg rounded-lg border border-border-subtle"
                >
                  <div className="flex-shrink-0 mt-0.5">
                    <ActionIcon action={action.action} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-white capitalize">
                        {action.action}
                      </span>
                      {action.duration && (
                        <span className="text-xs text-text-muted">
                          ({formatDuration(action.duration)})
                        </span>
                      )}
                      <span className="text-xs text-text-muted ml-auto">
                        {getRelativeTime(action._creationTime)}
                      </span>
                    </div>
                    {action.reason && (
                      <p className="text-sm text-text-secondary mb-1">
                        {action.reason}
                      </p>
                    )}
                    <p className="text-xs text-text-muted">
                      By {action.moderatorName}
                    </p>
                    {action.expiresAt && action.expiresAt > Date.now() && (
                      <p className="text-xs text-accent-primary mt-1">
                        Expires {getRelativeTime(action.expiresAt).replace('ago', 'from now')}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end px-4 py-3 border-t border-border-subtle flex-shrink-0">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}

export default ModerationHistory
