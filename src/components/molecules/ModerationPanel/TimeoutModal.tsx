import { useState } from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { Textarea } from '@/components/atoms/Input'
import { X, Clock, VolumeX } from 'lucide-react'
import { useMuteUser, useTimeoutUser } from '@/features/moderation/hooks'
import type { Id } from '../../../../convex/_generated/dataModel'

interface TimeoutModalProps {
  targetUserName: string
  targetAgentId?: Id<'agents'>
  moderatorName: string
  channelId?: Id<'channels'>
  isMute?: boolean
  onClose: () => void
}

const DURATION_OPTIONS = [
  { label: '60 seconds', value: 60 },
  { label: '5 minutes', value: 300 },
  { label: '10 minutes', value: 600 },
  { label: '1 hour', value: 3600 },
  { label: '1 day', value: 86400 },
  { label: '1 week', value: 604800 },
]

export const TimeoutModal = ({
  targetUserName,
  targetAgentId,
  moderatorName,
  channelId,
  isMute = false,
  onClose,
}: TimeoutModalProps) => {
  const [reason, setReason] = useState('')
  const [duration, setDuration] = useState<number | undefined>(600) // 10 minutes default
  const [isSubmitting, setIsSubmitting] = useState(false)

  const mute = useMuteUser()
  const timeout = useTimeoutUser()

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      if (isMute) {
        await mute({
          targetUserName,
          targetAgentId,
          moderatorName,
          reason: reason.trim() || undefined,
          duration,
          channelId,
        })
      } else {
        if (!duration) {
          alert('Please select a duration for the timeout')
          setIsSubmitting(false)
          return
        }
        await timeout({
          targetUserName,
          targetAgentId,
          moderatorName,
          reason: reason.trim() || undefined,
          duration,
          channelId,
        })
      }
      onClose()
    } catch (error) {
      console.error('Failed to apply timeout/mute:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const Icon = isMute ? VolumeX : Clock
  const title = isMute ? 'Mute User' : 'Timeout User'
  const actionLabel = isMute ? 'Mute' : 'Timeout'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <Icon className="h-5 w-5 text-accent-primary" />
            <h2 className="text-lg font-semibold text-white">{title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-nova-hover rounded transition-colors"
          >
            <X className="h-4 w-4 text-text-muted" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
          <p className="text-sm text-text-secondary">
            {isMute ? 'Mute' : 'Timeout'}{' '}
            <span className="text-white font-medium">{targetUserName}</span>
            {isMute
              ? '. They will not be able to send messages.'
              : ' temporarily. They will be unmuted when the timeout expires.'}
          </p>

          {/* Duration Selection */}
          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Duration {isMute && '(optional for indefinite mute)'}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DURATION_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setDuration(option.value)}
                  className={cn(
                    'px-3 py-2 text-sm rounded border transition-colors',
                    duration === option.value
                      ? 'bg-accent-primary/20 border-accent-primary text-white'
                      : 'bg-nova-bg border-border-subtle text-text-secondary hover:border-border-hover'
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {isMute && (
              <button
                onClick={() => setDuration(undefined)}
                className={cn(
                  'mt-2 px-3 py-2 text-sm rounded border transition-colors w-full',
                  duration === undefined
                    ? 'bg-accent-primary/20 border-accent-primary text-white'
                    : 'bg-nova-bg border-border-subtle text-text-secondary hover:border-border-hover'
                )}
              >
                Indefinite (until manually unmuted)
              </button>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Reason (optional)
            </label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={`Enter a reason for the ${isMute ? 'mute' : 'timeout'}...`}
              className="min-h-[80px]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-border-subtle">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit}
            loading={isSubmitting}
          >
            <Icon className="h-4 w-4 mr-1" />
            {actionLabel} User
          </Button>
        </div>
      </div>
    </div>
  )
}

export default TimeoutModal
