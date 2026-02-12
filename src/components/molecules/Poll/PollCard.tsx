import * as React from 'react'
import { cn } from '@/utils/cn'
import { Badge } from '@/components/atoms/Badge'
import { Button } from '@/components/atoms/Button'
import {
  BarChart3,
  Clock,
  Users,
  Lock,
  EyeOff,
  CheckSquare,
  X,
  MoreVertical,
  Trash2,
} from 'lucide-react'
import { PollResults } from './PollResults'

export interface PollOption {
  id: string
  text: string
}

export interface PollCardProps {
  pollId: string
  question: string
  options: PollOption[]
  voteCounts: Record<string, number>
  votersByOption?: Record<string, string[]>
  totalVotes: number
  uniqueVoters: number
  creatorName: string
  createdAt: number
  multipleChoice?: boolean
  anonymous?: boolean
  endsAt?: number
  isClosed?: boolean
  isExpired?: boolean
  currentUserName: string
  userVotes: string[]
  onVote: (optionId: string) => void
  onClose?: () => void
  onDelete?: () => void
  isVoting?: boolean
}

export function PollCard({
  pollId,
  question,
  options,
  voteCounts,
  votersByOption,
  totalVotes,
  uniqueVoters,
  creatorName,
  createdAt,
  multipleChoice = false,
  anonymous = false,
  endsAt,
  isClosed = false,
  isExpired = false,
  currentUserName,
  userVotes,
  onVote,
  onClose,
  onDelete,
  isVoting = false,
}: PollCardProps) {
  const [showMenu, setShowMenu] = React.useState(false)
  const [showResults, setShowResults] = React.useState(false)
  const menuRef = React.useRef<HTMLDivElement>(null)

  const isCreator = creatorName === currentUserName
  const hasVoted = userVotes.length > 0
  const canVote = !isClosed && !isExpired
  const shouldShowResults = !canVote || hasVoted || showResults

  // Close menu on outside click
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const formatTimeRemaining = (endTime: number) => {
    const now = Date.now()
    const diff = endTime - now
    if (diff <= 0) return 'Ended'

    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))

    if (hours > 24) {
      const days = Math.floor(hours / 24)
      return `${days}d remaining`
    }
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`
    }
    return `${minutes}m remaining`
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  return (
    <div className="bg-nova-card border border-border-subtle rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-3 border-b border-border-subtle bg-nova-bg-secondary/50">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <BarChart3 className="h-5 w-5 text-accent-primary flex-shrink-0 mt-0.5" />
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-text-primary leading-tight">{question}</h3>
            <div className="flex items-center gap-2 mt-1 flex-wrap">
              <span className="text-xs text-text-muted">by {creatorName}</span>
              <span className="text-xs text-text-subtle">|</span>
              <span className="text-xs text-text-muted">{formatDate(createdAt)}</span>
            </div>
          </div>
        </div>

        {/* Menu (for creator) */}
        {isCreator && (
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 text-text-muted hover:text-text-primary hover:bg-nova-hover rounded transition-colors"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            {showMenu && (
              <div className="absolute right-0 top-full mt-1 w-36 bg-nova-card border border-border-subtle rounded shadow-lg z-10">
                {canVote && onClose && (
                  <button
                    onClick={() => {
                      onClose()
                      setShowMenu(false)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-text-primary hover:bg-nova-hover transition-colors"
                  >
                    <Lock className="h-4 w-4" />
                    Close poll
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => {
                      onDelete()
                      setShowMenu(false)
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-accent-danger hover:bg-accent-danger/10 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete poll
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Badges */}
      <div className="flex items-center gap-2 px-3 pt-2 flex-wrap">
        {multipleChoice && (
          <Badge variant="info" size="sm" icon={<CheckSquare className="h-3 w-3" />}>
            Multiple choice
          </Badge>
        )}
        {anonymous && (
          <Badge variant="default" size="sm" icon={<EyeOff className="h-3 w-3" />}>
            Anonymous
          </Badge>
        )}
        {isClosed && (
          <Badge variant="danger" size="sm" icon={<Lock className="h-3 w-3" />}>
            Closed
          </Badge>
        )}
        {isExpired && !isClosed && (
          <Badge variant="warning" size="sm" icon={<Clock className="h-3 w-3" />}>
            Ended
          </Badge>
        )}
        {endsAt && canVote && (
          <Badge variant="default" size="sm" icon={<Clock className="h-3 w-3" />}>
            {formatTimeRemaining(endsAt)}
          </Badge>
        )}
      </div>

      {/* Options / Results */}
      <div className="p-3">
        {shouldShowResults ? (
          <PollResults
            options={options}
            voteCounts={voteCounts}
            votersByOption={votersByOption}
            totalVotes={totalVotes}
            userVotes={userVotes}
            onVote={canVote ? onVote : undefined}
            anonymous={anonymous}
            isVoting={isVoting}
          />
        ) : (
          <div className="space-y-2">
            {options.map((option) => (
              <button
                key={option.id}
                onClick={() => onVote(option.id)}
                disabled={isVoting}
                className={cn(
                  'w-full flex items-center gap-2 p-2.5 rounded border transition-all text-left',
                  'border-border-subtle hover:border-accent-primary hover:bg-accent-primary/5',
                  isVoting && 'opacity-50 cursor-not-allowed'
                )}
              >
                <div
                  className={cn(
                    'w-4 h-4 rounded-full border-2 flex-shrink-0',
                    multipleChoice ? 'rounded' : 'rounded-full',
                    'border-border-subtle'
                  )}
                />
                <span className="text-sm text-text-primary">{option.text}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-3 py-2 border-t border-border-subtle bg-nova-bg-secondary/30">
        <div className="flex items-center gap-3 text-xs text-text-muted">
          <span className="flex items-center gap-1">
            <Users className="h-3.5 w-3.5" />
            {uniqueVoters} {uniqueVoters === 1 ? 'voter' : 'voters'}
          </span>
          <span>{totalVotes} {totalVotes === 1 ? 'vote' : 'votes'}</span>
        </div>

        {!shouldShowResults && (
          <button
            onClick={() => setShowResults(true)}
            className="text-xs text-accent-primary hover:text-accent-primary/80 transition-colors"
          >
            View results
          </button>
        )}
        {shouldShowResults && !hasVoted && canVote && (
          <button
            onClick={() => setShowResults(false)}
            className="text-xs text-accent-primary hover:text-accent-primary/80 transition-colors"
          >
            Hide results
          </button>
        )}
      </div>
    </div>
  )
}

export default PollCard
