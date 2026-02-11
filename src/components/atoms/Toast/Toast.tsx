import * as React from 'react'
import { cn } from '@/utils/cn'
import { Button } from '@/components/atoms/Button'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'

export type ToastVariant = 'success' | 'error' | 'info' | 'warning'

export interface ToastProps {
  /** Toast message */
  message: string
  /** Toast title (optional) */
  title?: string
  /** Visual variant */
  variant?: ToastVariant
  /** Whether the toast is visible */
  isOpen: boolean
  /** Callback when toast is closed */
  onClose: () => void
  /** Auto close duration in ms (0 to disable) */
  duration?: number
  /** Action button label */
  actionLabel?: string
  /** Action button callback */
  onAction?: () => void
  /** Additional className */
  className?: string
}

const variantConfig = {
  success: {
    icon: CheckCircle,
    bg: 'bg-accent-success/10',
    border: 'border-accent-success/30',
    iconColor: 'text-accent-success',
  },
  error: {
    icon: AlertCircle,
    bg: 'bg-accent-danger/10',
    border: 'border-accent-danger/30',
    iconColor: 'text-accent-danger',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-accent-warning/10',
    border: 'border-accent-warning/30',
    iconColor: 'text-accent-warning',
  },
  info: {
    icon: Info,
    bg: 'bg-accent-primary/10',
    border: 'border-accent-primary/30',
    iconColor: 'text-accent-primary',
  },
}

export const Toast = ({
  message,
  title,
  variant = 'info',
  isOpen,
  onClose,
  duration = 5000,
  actionLabel,
  onAction,
  className,
}: ToastProps) => {
  const config = variantConfig[variant]
  const Icon = config.icon

  // Auto-close effect
  React.useEffect(() => {
    if (isOpen && duration > 0) {
      const timer = setTimeout(onClose, duration)
      return () => clearTimeout(timer)
    }
  }, [isOpen, duration, onClose])

  if (!isOpen) return null

  return (
    <div
      role="alert"
      aria-live="polite"
      className={cn(
        'fixed bottom-4 right-4 z-50 flex items-start gap-3',
        'w-full max-w-sm p-4 rounded-xl border shadow-lg',
        'animate-in slide-in-from-bottom-2 fade-in duration-200',
        config.bg,
        config.border,
        'bg-nova-secondary',
        className
      )}
    >
      <Icon className={cn('h-5 w-5 shrink-0 mt-0.5', config.iconColor)} />
      
      <div className="flex-1 min-w-0">
        {title && (
          <h4 className="font-medium text-white text-sm mb-0.5">
            {title}
          </h4>
        )}
        <p className="text-sm text-text-muted leading-relaxed">
          {message}
        </p>
        
        {actionLabel && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-2 h-7 px-2 text-xs"
            onClick={onAction}
          >
            {actionLabel}
          </Button>
        )}
      </div>

      <button
        onClick={onClose}
        className={cn(
          'shrink-0 p-1 rounded-lg transition-colors',
          'text-text-muted hover:text-white hover:bg-white/10'
        )}
        aria-label="Close notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

// Toast container for managing multiple toasts
export interface ToastItem extends Omit<ToastProps, 'isOpen' | 'onClose'> {
  id: string
}

export interface ToastContainerProps {
  toasts: ToastItem[]
  onRemove: (id: string) => void
  className?: string
}

export const ToastContainer = ({
  toasts,
  onRemove,
  className,
}: ToastContainerProps) => {
  return (
    <div
      className={cn(
        'fixed bottom-4 right-4 z-50 flex flex-col gap-2',
        'pointer-events-none',
        className
      )}
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast
            {...toast}
            isOpen={true}
            onClose={() => onRemove(toast.id)}
          />
        </div>
      ))}
    </div>
  )
}
