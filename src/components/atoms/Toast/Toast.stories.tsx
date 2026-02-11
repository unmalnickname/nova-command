import type { Meta, StoryObj } from '@storybook/react-vite'
import { Toast, ToastContainer } from './Toast'
import { useState } from 'react'
import { Button } from '@/components/atoms/Button'

const meta: Meta<typeof Toast> = {
  title: 'Atoms/Toast',
  component: Toast,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['success', 'error', 'info', 'warning'],
    },
    duration: {
      control: { type: 'number', min: 0, max: 30000, step: 1000 },
    },
  },
}

export default meta
type Story = StoryObj<typeof Toast>

// Wrapper component for interactive demos
const ToastDemo = (props: React.ComponentProps<typeof Toast>) => {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <div>
      <Button onClick={() => setIsOpen(true)}>Show Toast</Button>
      <Toast {...props} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  )
}

export const Default: Story = {
  args: {
    message: 'This is a toast notification',
    variant: 'info',
    isOpen: true,
    onClose: () => {},
  },
}

export const WithTitle: Story = {
  args: {
    title: 'Notification',
    message: 'Your changes have been saved successfully.',
    variant: 'success',
    isOpen: true,
    onClose: () => {},
  },
}

export const Variants: Story = {
  render: () => (
    <div className="flex flex-col gap-4">
      <Toast
        variant="success"
        title="Success"
        message="Operation completed successfully"
        isOpen={true}
        onClose={() => {}}
        duration={0}
      />
      <Toast
        variant="error"
        title="Error"
        message="Something went wrong. Please try again."
        isOpen={true}
        onClose={() => {}}
        duration={0}
      />
      <Toast
        variant="warning"
        title="Warning"
        message="Please review your settings before continuing."
        isOpen={true}
        onClose={() => {}}
        duration={0}
      />
      <Toast
        variant="info"
        title="Info"
        message="New updates are available for your workspace."
        isOpen={true}
        onClose={() => {}}
        duration={0}
      />
    </div>
  ),
}

export const WithAction: Story = {
  args: {
    title: 'Deployment Ready',
    message: 'Your application is ready to deploy.',
    variant: 'success',
    actionLabel: 'Deploy Now',
    onAction: () => alert('Deploying...'),
    isOpen: true,
    onClose: () => {},
    duration: 0,
  },
}

export const AutoClose: Story = {
  render: () => <ToastDemo message="This toast will close in 3 seconds" duration={3000} isOpen={true} onClose={() => {}} />,
}

export const InteractiveDemo: Story = {
  render: () => {
    const [toasts, setToasts] = useState<Array<{ id: string; variant: 'success' | 'error' | 'info' | 'warning'; message: string }>>([])
    
    const addToast = (variant: 'success' | 'error' | 'info' | 'warning') => {
      const id = Math.random().toString(36).substring(7)
      const messages = {
        success: 'Operation completed successfully!',
        error: 'An error occurred while processing.',
        info: 'Here is some information for you.',
        warning: 'Please be careful with this action.',
      }
      setToasts(prev => [...prev, { id, variant, message: messages[variant] }])
    }
    
    const removeToast = (id: string) => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <Button variant="success" onClick={() => addToast('success')}>Success</Button>
          <Button variant="danger" onClick={() => addToast('error')}>Error</Button>
          <Button variant="primary" onClick={() => addToast('info')}>Info</Button>
          <Button onClick={() => addToast('warning')}>Warning</Button>
        </div>
        <ToastContainer
          toasts={toasts.map(t => ({ ...t, title: t.variant.charAt(0).toUpperCase() + t.variant.slice(1) }))}
          onRemove={removeToast}
        />
      </div>
    )
  },
}
