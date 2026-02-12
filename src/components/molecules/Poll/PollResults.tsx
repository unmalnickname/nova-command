import * as React from 'react'
import { cn } from '@/utils/cn'
import { Check } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/atoms/Tooltip'

export interface PollOption {
  id: string
  text: string
}

export interface PollResultsProps {
  options: PollOption[]
  voteCounts: Record<string, number>
  votersByOption?: Record<string, string[]>
  totalVotes: number
  userVotes: string[]
  onVote?: (optionId: string) => void
  anonymous?: boolean
  isVoting?: boolean
}

export function PollResults({
  options,
  voteCounts,
  votersByOption,
  totalVotes,
  userVotes,
  onVote,
  anonymous = false,
  isVoting = false,
}: PollResultsProps) {
  const maxVotes = Math.max(...Object.values(voteCounts), 1)

  const getPercentage = (optionId: string) => {
    if (totalVotes === 0) return 0
    return Math.round((voteCounts[optionId] / totalVotes) * 100)
  }

  const isWinning = (optionId: string) => {
    return voteCounts[optionId] === maxVotes && maxVotes > 0
  }

  return (
    <div className="space-y-2">
      {options.map((option) => {
        const voteCount = voteCounts[option.id] || 0
        const percentage = getPercentage(option.id)
        const hasUserVoted = userVotes.includes(option.id)
        const winning = isWinning(option.id)
        const voters = votersByOption?.[option.id] || []

        const ResultBar = (
          <div
            key={option.id}
            onClick={() => onVote?.(option.id)}
            className={cn(
              'relative rounded overflow-hidden transition-all',
              onVote && !isVoting && 'cursor-pointer hover:ring-2 hover:ring-accent-primary/30',
              isVoting && 'opacity-50 cursor-not-allowed'
            )}
          >
            {/* Background bar */}
            <div className="absolute inset-0 bg-nova-bg-secondary" />

            {/* Progress bar */}
            <div
              className={cn(
                'absolute inset-y-0 left-0 transition-all duration-500',
                winning ? 'bg-accent-primary/30' : 'bg-border-subtle',
                hasUserVoted && 'bg-accent-primary/40'
              )}
              style={{ width: `${percentage}%` }}
            />

            {/* Content */}
            <div className="relative flex items-center justify-between p-2.5">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {/* Vote indicator */}
                <div
                  className={cn(
                    'w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors',
                    hasUserVoted
                      ? 'bg-accent-primary border-accent-primary'
                      : 'border-border-subtle bg-transparent'
                  )}
                >
                  {hasUserVoted && <Check className="h-2.5 w-2.5 text-white" />}
                </div>

                {/* Option text */}
                <span
                  className={cn(
                    'text-sm truncate',
                    winning ? 'text-text-primary font-medium' : 'text-text-secondary'
                  )}
                >
                  {option.text}
                </span>
              </div>

              {/* Vote count and percentage */}
              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                <span
                  className={cn(
                    'text-sm tabular-nums',
                    winning ? 'text-text-primary font-medium' : 'text-text-muted'
                  )}
                >
                  {percentage}%
                </span>
                <span className="text-xs text-text-muted tabular-nums min-w-[2.5rem] text-right">
                  ({voteCount})
                </span>
              </div>
            </div>
          </div>
        )

        // Wrap with tooltip if we have voter names and not anonymous
        if (!anonymous && voters.length > 0) {
          return (
            <Tooltip key={option.id}>
              <TooltipTrigger asChild>{ResultBar}</TooltipTrigger>
              <TooltipContent side="right" className="max-w-xs">
                <div className="text-xs">
                  <div className="font-medium mb-1">Voters ({voters.length})</div>
                  <div className="text-text-muted">
                    {voters.slice(0, 10).join(', ')}
                    {voters.length > 10 && ` and ${voters.length - 10} more`}
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          )
        }

        return ResultBar
      })}
    </div>
  )
}

export default PollResults
