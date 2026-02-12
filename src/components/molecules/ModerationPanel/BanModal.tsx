import { useState } from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { Textarea } from '@/components/atoms/Input'
import { X, Ban, LogOut, AlertTriangle } from 'lucide-react'
import { useBanUser, useKickUser } from '@/features/moderation/hooks'
import type { Id } from '../../../../convex/_generated/dataModel'

interface BanModalProps {
  targetUserName: string
  targetAgentId?: Id<'agents'>
  moderatorName: string
  isKick?: boolean
  onClose: () => void
}

export const BanModal = ({
  targetUserName,
  targetAgentId,
  moderatorName,
  isKick = false,
  onClose,
}: BanModalProps) => {
  const [reason, setReason] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  const ban = useBanUser()
  const kick = useKickUser()

  const handleSubmit = async () => {
    if (!isKick && !confirmed) {
      setConfirmed(true)
      return
    }

    setIsSubmitting(true)
    try {
      if (isKick) {
        await kick({
          targetUserName,
          targetAgentId,
          moderatorName,
          reason: reason.trim() || undefined,
        })
      } else {
        await ban({
          targetUserName,
          targetAgentId,
          moderatorName,
          reason: reason.trim() || undefined,
        })
      }
      onClose()
    } catch (error) {
      console.error('Failed to apply ban/kick:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const Icon = isKick ? LogOut : Ban
  const title = isKick ? 'Kick User' : 'Ban User'
  const actionLabel = isKick ? 'Kick' : confirmed ? 'Confirm Ban' : 'Ban'
  const actionColor = isKick ? 'bg-orange-500 hover:bg-orange-600' : 'bg-accent-danger hover:bg-accent-danger/90'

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
            <Icon className={cn('h-5 w-5', isKick ? 'text-orange-400' : 'text-accent-danger')} />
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
          {/* Warning for ban */}
          {!isKick && (
            <div className="flex gap-3 p-3 bg-accent-danger/10 border border-accent-danger/20 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-accent-danger flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="text-accent-danger font-medium">This action is permanent</p>
                <p className="text-text-secondary mt-1">
                  Banning a user will permanently prevent them from participating.
                  This action can only be reversed by unbanning.
                </p>
              </div>
            </div>
          )}

          <p className="text-sm text-text-secondary">
            {isKick ? 'Kick' : 'Ban'}{' '}
            <span className="text-white font-medium">{targetUserName}</span>
            {isKick
              ? ' from the server. They can rejoin if they have access.'
              : ' permanently from the server.'}
          </p>

          <div>
            <label className="block text-sm font-medium text-text-primary mb-2">
              Reason (optional but recommended)
            </label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={`Enter a reason for the ${isKick ? 'kick' : 'ban'}...`}
              className="min-h-[100px]"
            />
          </div>

          {/* Confirmation checkbox for ban */}
          {!isKick && confirmed && (
            <div className="flex items-center gap-2 p-3 bg-nova-bg rounded-lg">
              <input
                type="checkbox"
                id="confirm-ban"
                className="w-4 h-4 rounded border-border-subtle bg-nova-input"
                onChange={(e) => !e.target.checked && setConfirmed(false)}
                defaultChecked
              />
              <label htmlFor="confirm-ban" className="text-sm text-text-secondary">
                I understand this action is permanent
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-2 px-4 py-3 border-t border-border-subtle">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            loading={isSubmitting}
            className={cn('text-white', actionColor)}
          >
            <Icon className="h-4 w-4 mr-1" />
            {actionLabel} User
          </Button>
        </div>
      </div>
    </div>
  )
}

export default BanModal
