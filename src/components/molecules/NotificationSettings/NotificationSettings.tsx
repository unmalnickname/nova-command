import * as React from 'react'
import { cn } from '@/utils/cn'
import { Toggle } from '@/components/atoms/Toggle'
import { MessageSquare, AtSign, Mail, Volume2, Bell } from 'lucide-react'

export interface NotificationPreferences {
  notifyAllMessages: boolean
  notifyMentions: boolean
  notifyDMs: boolean
  soundEnabled: boolean
  desktopNotifications: boolean
}

export interface NotificationSettingsProps {
  /** Current notification preferences */
  preferences: NotificationPreferences
  /** Callback when a preference changes */
  onChange: (key: keyof NotificationPreferences, value: boolean) => void
  /** Loading state while saving */
  isSaving?: boolean
  /** Additional class names */
  className?: string
}

interface SettingGroupProps {
  title: string
  children: React.ReactNode
}

const SettingGroup: React.FC<SettingGroupProps> = ({ title, children }) => (
  <div className="space-y-3">
    <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider">
      {title}
    </h3>
    <div className="space-y-4">{children}</div>
  </div>
)

interface SettingRowProps {
  icon: React.ReactNode
  label: string
  description: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

const SettingRow: React.FC<SettingRowProps> = ({
  icon,
  label,
  description,
  checked,
  onChange,
  disabled,
}) => (
  <div className="flex items-start gap-3 p-3 rounded-lg bg-nova-card border border-border-subtle hover:border-border-hover transition-colors">
    <div className="p-2 rounded-md bg-nova-bg text-text-muted">{icon}</div>
    <div className="flex-1 min-w-0">
      <Toggle
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        label={label}
        description={description}
        size="md"
      />
    </div>
  </div>
)

export const NotificationSettings: React.FC<NotificationSettingsProps> = ({
  preferences,
  onChange,
  isSaving = false,
  className,
}) => {
  return (
    <div className={cn('space-y-6', className)}>
      {/* Messages Category */}
      <SettingGroup title="Messages">
        <SettingRow
          icon={<MessageSquare className="h-4 w-4" />}
          label="All Messages"
          description="Receive notifications for all new messages in channels"
          checked={preferences.notifyAllMessages}
          onChange={(v) => onChange('notifyAllMessages', v)}
          disabled={isSaving}
        />
        <SettingRow
          icon={<AtSign className="h-4 w-4" />}
          label="Mentions"
          description="Receive notifications when you are mentioned"
          checked={preferences.notifyMentions}
          onChange={(v) => onChange('notifyMentions', v)}
          disabled={isSaving}
        />
        <SettingRow
          icon={<Mail className="h-4 w-4" />}
          label="Direct Messages"
          description="Receive notifications for direct messages from agents"
          checked={preferences.notifyDMs}
          onChange={(v) => onChange('notifyDMs', v)}
          disabled={isSaving}
        />
      </SettingGroup>

      {/* Sound Category */}
      <SettingGroup title="Sound & Desktop">
        <SettingRow
          icon={<Volume2 className="h-4 w-4" />}
          label="Notification Sounds"
          description="Play a sound when notifications arrive"
          checked={preferences.soundEnabled}
          onChange={(v) => onChange('soundEnabled', v)}
          disabled={isSaving}
        />
        <SettingRow
          icon={<Bell className="h-4 w-4" />}
          label="Desktop Notifications"
          description="Show system notifications on your desktop"
          checked={preferences.desktopNotifications}
          onChange={(v) => onChange('desktopNotifications', v)}
          disabled={isSaving}
        />
      </SettingGroup>

      {/* Saving indicator */}
      {isSaving && (
        <div className="flex items-center gap-2 text-xs text-text-muted">
          <div className="h-3 w-3 border-2 border-accent-primary border-t-transparent rounded-full animate-spin" />
          <span>Saving...</span>
        </div>
      )}
    </div>
  )
}

export default NotificationSettings
