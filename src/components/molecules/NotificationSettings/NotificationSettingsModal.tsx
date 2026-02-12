import * as React from 'react'
import { cn } from '@/utils/cn'
import { X, Bell } from 'lucide-react'
import { Button } from '@/components/atoms/Button'
import { NotificationSettings } from './NotificationSettings'
import type { NotificationPreferences } from './NotificationSettings'

export interface NotificationSettingsModalProps {
  /** Modal open state */
  isOpen: boolean
  /** Close callback */
  onClose: () => void
  /** Current notification preferences */
  preferences: NotificationPreferences
  /** Callback when a preference changes - saves automatically */
  onPreferenceChange: (key: keyof NotificationPreferences, value: boolean) => void
  /** Loading state while saving */
  isSaving?: boolean
  /** Additional class names */
  className?: string
}

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({
  isOpen,
  onClose,
  preferences,
  onPreferenceChange,
  isSaving = false,
  className,
}) => {
  // Handle escape key
  React.useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // Prevent scroll when modal is open
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notification-settings-title"
        className={cn(
          'relative w-full max-w-md max-h-[90vh] overflow-hidden bg-nova-bg-secondary border border-border-subtle rounded-xl shadow-2xl',
          className
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-accent-primary/20">
              <Bell className="h-5 w-5 text-accent-primary" />
            </div>
            <div>
              <h2
                id="notification-settings-title"
                className="text-lg font-semibold text-text-primary"
              >
                Notification Settings
              </h2>
              <p className="text-sm text-text-muted">
                Manage how you receive notifications
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-nova-hover transition-colors text-text-muted"
            aria-label="Close notification settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-140px)]">
          <NotificationSettings
            preferences={preferences}
            onChange={onPreferenceChange}
            isSaving={isSaving}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end p-4 border-t border-border-subtle bg-nova-bg">
          <Button variant="secondary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}

export default NotificationSettingsModal
