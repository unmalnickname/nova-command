import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  type: ToastType
  title: string
  message?: string
  duration?: number
}

interface ToastContextValue {
  toasts: Toast[]
  addToast: (toast: Omit<Toast, 'id'>) => void
  removeToast: (id: string) => void
  success: (title: string, message?: string) => void
  error: (title: string, message?: string) => void
  warning: (title: string, message?: string) => void
  info: (title: string, message?: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

const ToastIcon = ({ type }: { type: ToastType }) => {
  switch (type) {
    case 'success':
      return <CheckCircle className="h-5 w-5 text-accent-success" />
    case 'error':
      return <AlertCircle className="h-5 w-5 text-accent-danger" />
    case 'warning':
      return <AlertTriangle className="h-5 w-5 text-accent-warning" />
    case 'info':
      return <Info className="h-5 w-5 text-accent-primary" />
  }
}

const ToastItem = ({
  toast,
  onRemove,
}: {
  toast: Toast
  onRemove: () => void
}) => {
  return (
    <div
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg border shadow-lg backdrop-blur-md animate-in slide-in-from-right-full duration-300',
        'bg-nova-secondary/95 border-border-subtle'
      )}
      role="alert"
      aria-live="polite"
    >
      <ToastIcon type={toast.type} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white">{toast.title}</p>
        {toast.message && (
          <p className="text-xs text-text-muted mt-0.5">{toast.message}</p>
        )}
      </div>
      <button
        onClick={onRemove}
        className="p-1 text-text-muted hover:text-white rounded transition-colors"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}

export const ToastProvider = ({ children }: { children: ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const addToast = useCallback(
    (toast: Omit<Toast, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`
      const newToast = { ...toast, id }
      setToasts((prev) => [...prev, newToast])

      // Auto-remove after duration
      const duration = toast.duration ?? 4000
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration)
      }
    },
    [removeToast]
  )

  const success = useCallback(
    (title: string, message?: string) => addToast({ type: 'success', title, message }),
    [addToast]
  )

  const error = useCallback(
    (title: string, message?: string) => addToast({ type: 'error', title, message, duration: 6000 }),
    [addToast]
  )

  const warning = useCallback(
    (title: string, message?: string) => addToast({ type: 'warning', title, message }),
    [addToast]
  )

  const info = useCallback(
    (title: string, message?: string) => addToast({ type: 'info', title, message }),
    [addToast]
  )

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast, success, error, warning, info }}>
      {children}
      {/* Toast container with proper ARIA live region */}
      <div
        className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2 max-w-sm"
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        aria-relevant="additions removals"
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onRemove={() => removeToast(toast.id)}
          />
        ))}
      </div>
      {/* Screen reader announcement for new toasts */}
      <div className="sr-only" role="status" aria-live="assertive" aria-atomic="true">
        {toasts.length > 0 && toasts[toasts.length - 1] && (
          <span>
            {toasts[toasts.length - 1].type === 'error' ? 'Error: ' : ''}
            {toasts[toasts.length - 1].title}
            {toasts[toasts.length - 1].message ? `. ${toasts[toasts.length - 1].message}` : ''}
          </span>
        )}
      </div>
    </ToastContext.Provider>
  )
}
