import { useState } from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { Textarea } from '@/components/atoms/Input'
import { X, AlertTriangle } from 'lucide-react'
import { useWarnUser } from '@/features/moderation/hooks'
import type { Id } from '../../../../convex/_generated/dataModel'

interface WarnModalProps {
  targetUserName: string
  targetAgentId?: Id<'agents'>
  moderatorName: string
  channelId?: Id<'channels'>
  onClose: () => void
}

export const WarnModal = ({
  targetUserName,
  targetAgentId,
  moderatorName,
  channelId,
  onClose,
}: WarnModalProps) => {
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const warn = useWarnUser()

  const handleSubmit = async () => {
    setIsSubmitting(true)
    try {
      await warn({
        targetUserName,
        targetAgentId,
        moderatorName,
        reason: reason.trim() || undefined,
        channelId,
      })
      onClose()
    } catch (error) {
      console.error('Failed to warn user:', error)
    } finally {
      setIsSubmitting(false)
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
      <div className="relative w-full max-w-md bg-nova-secondary border border-border-subtle rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-accent-warning" />
            <h2 className="text-lg font-semibold text-white">Warn User</h2>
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
            Issue a warning to <span className="text-white font-medium">{targetUserName}</span>.
            This will be recorded in their moderation history.
          </p>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Reason (optional)
            </label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter a reason for the warning..."
              className="min-h-[100px]"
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
            className="bg-accent-warning hover:bg-accent-warning/90"
          >
            <AlertTriangle className="h-4 w-4 mr-1" />
            Warn User
          </Button>
        </div>
      </div>
    </div>
  )
}

export default WarnModal
