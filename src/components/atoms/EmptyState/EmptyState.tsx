import * as React from 'react'
import { cn } from '@/utils/cn'
import { Button } from '../Button'

export interface EmptyStateProps {
  /** Icon to display */
  icon?: React.ReactNode
  /** Title text */
  title: string
  /** Description text */
  description?: string
  /** Primary action button text */
  actionLabel?: string
  /** Primary action button handler */
  onAction?: () => void
  /** Secondary action for the empty state */
  secondaryAction?: React.ReactNode
  /** Visual variant */
  variant?: 'default' | 'compact' | 'card'
  /** Custom className */
  className?: string
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ 
    icon, 
    title, 
    description, 
    actionLabel, 
    onAction, 
    secondaryAction,
    variant = 'default',
    className 
  }, ref) => {
    const variantStyles = {
      default: 'py-12 px-6',
      compact: 'py-6 px-4',
      card: 'py-8 px-6 bg-nova-card border border-border-subtle rounded-xl',
    }

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col items-center justify-center text-center',
          variantStyles[variant],
          className
        )}
      >
        {icon && (
          <div className="mb-4 p-3 bg-nova-input rounded-full">
            <div className="text-text-muted">
              {icon}
            </div>
          </div>
        )}
        
        <h3 className="text-white font-medium text-base mb-2">
          {title}
        </h3>
        
        {description && (
          <p className="text-text-muted text-sm max-w-xs mb-4">
            {description}
          </p>
        )}
        
        {(actionLabel || secondaryAction) && (
          <div className="flex flex-col sm:flex-row gap-3 items-center">
            {actionLabel && onAction && (
              <Button onClick={onAction} size="sm">
                {actionLabel}
              </Button>
            )}
            {secondaryAction}
          </div>
        )}
      </div>
    )
  }
)
EmptyState.displayName = 'EmptyState'

export { EmptyState }
