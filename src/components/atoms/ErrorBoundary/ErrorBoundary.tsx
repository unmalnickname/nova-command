import * as React from 'react'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'
import { cn } from '@/utils/cn'

export interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void
  onReset?: () => void
  className?: string
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.props.onError?.(error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    this.props.onReset?.()
  }

  handleGoHome = () => {
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className={cn(
          'flex flex-col items-center justify-center min-h-[400px] p-8 bg-nova-secondary rounded-xl border border-border-subtle',
          this.props.className
        )}>
          <div className="size-16 rounded-full bg-accent-danger/20 flex items-center justify-center mb-4">
            <AlertTriangle className="h-8 w-8 text-accent-danger" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Something went wrong</h2>
          <p className="text-text-muted text-center max-w-md mb-6">
            An unexpected error occurred. Please try again or return to the home page.
          </p>
          {this.state.error && (
            <div className="w-full max-w-md mb-6 p-3 bg-nova-bg rounded-lg border border-border-subtle">
              <p className="text-xs font-mono text-accent-danger truncate">
                {this.state.error.message}
              </p>
            </div>
          )}
          <div className="flex items-center gap-3">
            <button
              onClick={this.handleReset}
              className="flex items-center gap-2 px-4 py-2 bg-accent-primary hover:bg-accent-primary/90 text-white rounded-lg transition-colors"
            >
              <RefreshCw className="h-4 w-4" />
              Try Again
            </button>
            <button
              onClick={this.handleGoHome}
              className="flex items-center gap-2 px-4 py-2 bg-nova-input hover:bg-nova-hover text-text-muted hover:text-white rounded-lg transition-colors"
            >
              <Home className="h-4 w-4" />
              Go Home
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Functional wrapper with hooks support
export interface ErrorBoundaryWrapperProps extends Omit<ErrorBoundaryProps, 'onReset'> {
  resetKeys?: unknown[]
}

export function ErrorBoundaryWrapper({ children, resetKeys, ...props }: ErrorBoundaryWrapperProps) {
  const [resetCount, setResetCount] = React.useState(0)

  // Reset error boundary when resetKeys change
  React.useEffect(() => {
    setResetCount(c => c + 1)
  }, resetKeys)

  return (
    <ErrorBoundary
      key={resetCount}
      onReset={() => setResetCount(c => c + 1)}
      {...props}
    >
      {children}
    </ErrorBoundary>
  )
}
