import type { Meta, StoryObj } from '@storybook/react-vite'
import { ErrorBoundary, ErrorBoundaryWrapper } from './ErrorBoundary'
import { useState } from 'react'
import { Button } from '@/components/atoms/Button'

const meta: Meta<typeof ErrorBoundary> = {
  title: 'Atoms/ErrorBoundary',
  component: ErrorBoundary,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'Error Boundary component that catches JavaScript errors in child components and displays a fallback UI instead of crashing the app.',
      },
    },
  },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof ErrorBoundary>

// Component that throws an error
const BuggyComponent = ({ shouldThrow }: { shouldThrow: boolean }) => {
  if (shouldThrow) {
    throw new Error('This is a test error!')
  }
  return <div className="p-4 bg-nova-secondary rounded-lg text-white">Everything is working fine!</div>
}

export const Default: Story = {
  render: () => {
    const [throwError, setThrowError] = useState(false)
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => setThrowError(false)} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundary onReset={() => setThrowError(false)}>
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundary>
      </div>
    )
  },
}

export const WithCustomFallback: Story = {
  render: () => {
    const [throwError, setThrowError] = useState(false)
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => setThrowError(false)} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundary
          fallback={
            <div className="p-6 bg-accent-primary/10 border border-accent-primary/30 rounded-lg text-center">
              <h3 className="text-accent-primary font-semibold mb-1">Custom Error UI</h3>
              <p className="text-text-muted text-sm">Something went wrong, but we handled it gracefully.</p>
            </div>
          }
        >
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundary>
      </div>
    )
  },
}

export const WithWrapper: Story = {
  render: () => {
    const [resetKey, setResetKey] = useState(0)
    const [throwError, setThrowError] = useState(false)
    
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => { setThrowError(false); setResetKey(k => k + 1); }} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundaryWrapper resetKeys={[resetKey]}>
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundaryWrapper>
      </div>
    )
  },
}

export const ErrorCallback: Story = {
  render: () => {
    const [errorLog, setErrorLog] = useState<string[]>([])
    const [throwError, setThrowError] = useState(false)
    
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button onClick={() => setThrowError(false)} variant="secondary">Reset</Button>
          <Button onClick={() => setThrowError(true)} variant="danger">Trigger Error</Button>
        </div>
        <ErrorBoundary
          onError={(error) => setErrorLog(prev => [...prev, error.message])}
          onReset={() => setThrowError(false)}
        >
          <BuggyComponent shouldThrow={throwError} />
        </ErrorBoundary>
        {errorLog.length > 0 && (
          <div className="p-3 bg-nova-input rounded-lg">
            <h4 className="text-xs font-semibold text-text-muted mb-1">Error Log:</h4>
            {errorLog.map((msg, i) => (
              <div key={i} className="text-xs text-accent-danger font-mono">{msg}</div>
            ))}
          </div>
        )}
      </div>
    )
  },
}
