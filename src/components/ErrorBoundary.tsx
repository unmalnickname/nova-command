import { Component, type ReactNode } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null })
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="flex flex-col items-center justify-center min-h-[200px] p-8 text-center">
          <div className="size-16 rounded-full bg-accent-danger/20 flex items-center justify-center mb-4">
            <AlertCircle className="h-8 w-8 text-accent-danger" />
          </div>
          <h2 className="text-lg font-bold text-white mb-2">Something went wrong</h2>
          <p className="text-sm text-text-muted mb-4 max-w-md">
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
          <button
            onClick={this.handleRetry}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-accent-primary hover:bg-accent-primary/80 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
        </div>
      )
    }

    return this.props.children
  }
}

// Smaller error boundary for individual components
export const ComponentErrorBoundary = ({
  children,
  name = 'Component',
}: {
  children: ReactNode
  name?: string
}) => {
  return (
    <ErrorBoundary
      fallback={
        <div className="flex items-center gap-2 p-4 rounded-lg bg-accent-danger/10 border border-accent-danger/20">
          <AlertCircle className="h-4 w-4 text-accent-danger shrink-0" />
          <p className="text-xs text-accent-danger">
            {name} failed to load. Please refresh the page.
          </p>
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  )
}
