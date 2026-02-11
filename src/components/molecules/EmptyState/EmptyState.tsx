import * as React from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { Folder, MessageSquare, Users, FileText, Mic, Bot } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface EmptyStateAction {
  label: string
  onClick: () => void
  variant?: 'primary' | 'secondary' | 'ghost'
  icon?: LucideIcon
}

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Icon to display */
  icon?: LucideIcon
  /** Title text */
  title: string
  /** Description text */
  description?: string
  /** Primary action button */
  action?: EmptyStateAction
  /** Secondary action */
  secondaryAction?: EmptyStateAction
  /** Size variant */
  size?: 'sm' | 'md' | 'lg'
  /** Visual variant */
  variant?: 'default' | 'centered' | 'inline'
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      icon: Icon = Folder,
      title,
      description,
      action,
      secondaryAction,
      size = 'md',
      variant = 'default',
      className,
      ...props
    },
    ref
  ) => {
    const sizeStyles = {
      sm: {
        container: 'py-6 px-4',
        iconWrapper: 'w-10 h-10 mb-3',
        icon: 'w-5 h-5',
        title: 'text-sm',
        description: 'text-xs',
      },
      md: {
        container: 'py-10 px-6',
        iconWrapper: 'w-14 h-14 mb-4',
        icon: 'w-7 h-7',
        title: 'text-base',
        description: 'text-sm',
      },
      lg: {
        container: 'py-16 px-8',
        iconWrapper: 'w-20 h-20 mb-6',
        icon: 'w-10 h-10',
        title: 'text-lg',
        description: 'text-base',
      },
    }

    const styles = sizeStyles[size]

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center text-center',
          styles.container,
          variant === 'centered' && 'justify-center h-full',
          variant === 'inline' && 'py-4',
          className
        )}
        {...props}
      >
        <div
          className={cn(
            'rounded-full bg-nova-input flex items-center justify-center',
            styles.iconWrapper
          )}
        >
          <Icon className={cn('text-text-muted', styles.icon)} />
        </div>

        <h3 className={cn('font-medium text-text-primary mb-1', styles.title)}>
          {title}
        </h3>

        {description && (
          <p className={cn('text-text-muted max-w-sm mb-4', styles.description)}>
            {description}
          </p>
        )}

        {(action || secondaryAction) && (
          <div className="flex items-center gap-3 mt-2">
            {action && (
              <Button
                variant={action.variant || 'primary'}
                size={size === 'lg' ? 'md' : 'sm'}
                onClick={action.onClick}
              >
                {action.icon && <action.icon className="w-4 h-4 mr-1.5" />}
                {action.label}
              </Button>
            )}
            {secondaryAction && (
              <Button
                variant={secondaryAction.variant || 'ghost'}
                size={size === 'lg' ? 'md' : 'sm'}
                onClick={secondaryAction.onClick}
              >
                {secondaryAction.icon && <secondaryAction.icon className="w-4 h-4 mr-1.5" />}
                {secondaryAction.label}
              </Button>
            )}
          </div>
        )}
      </div>
    )
  }
)
EmptyState.displayName = 'EmptyState'

// Preset empty states for common scenarios
const presets = {
  noMessages: {
    icon: MessageSquare,
    title: 'No messages yet',
    description: 'Start the conversation by sending a message.',
  },
  noAgents: {
    icon: Bot,
    title: 'No agents available',
    description: 'Spawn an agent to get started with your tasks.',
  },
  noFiles: {
    icon: Folder,
    title: 'No files yet',
    description: 'Upload files or create new documents to get started.',
  },
  noTasks: {
    icon: FileText,
    title: 'No tasks yet',
    description: 'Create a task to start organizing your work.',
  },
  noMembers: {
    icon: Users,
    title: 'No members online',
    description: 'Invite team members to collaborate.',
  },
  noVoice: {
    icon: Mic,
    title: 'No one in voice',
    description: 'Join the voice channel to start a conversation.',
  },
}

export type EmptyStatePreset = keyof typeof presets

export interface PresetEmptyStateProps extends Omit<EmptyStateProps, 'icon' | 'title' | 'description'> {
  preset: EmptyStatePreset
  /** Override title */
  title?: string
  /** Override description */
  description?: string
}

const PresetEmptyState = React.forwardRef<HTMLDivElement, PresetEmptyStateProps>(
  ({ preset, title, description, ...props }, ref) => {
    const config = presets[preset]
    return (
      <EmptyState
        ref={ref}
        icon={config.icon}
        title={title || config.title}
        description={description || config.description}
        {...props}
      />
    )
  }
)
PresetEmptyState.displayName = 'PresetEmptyState'

export { EmptyState, PresetEmptyState, presets }
