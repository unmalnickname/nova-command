import type { Meta, StoryObj } from '@storybook/react-vite'
import { EmptyState, PresetEmptyState } from './EmptyState'
import { FolderPlus, Users, Plus } from 'lucide-react'

const meta: Meta<typeof EmptyState> = {
  title: 'Molecules/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    variant: {
      control: 'select',
      options: ['default', 'centered', 'inline'],
    },
  },
}

export default meta
type Story = StoryObj<typeof EmptyState>

export const Default: Story = {
  args: {
    title: 'No items yet',
    description: 'Get started by creating your first item.',
  },
}

export const WithAction: Story = {
  args: {
    title: 'No files yet',
    description: 'Upload files or create new documents to get started.',
    action: {
      label: 'Upload File',
      onClick: () => {},
      icon: FolderPlus,
      variant: 'primary',
    },
  },
}

export const WithTwoActions: Story = {
  args: {
    title: 'No team members',
    description: 'Invite team members to collaborate on this project.',
    action: {
      label: 'Invite Members',
      onClick: () => {},
      icon: Users,
      variant: 'primary',
    },
    secondaryAction: {
      label: 'Learn More',
      onClick: () => {},
      variant: 'ghost',
    },
  },
}

export const Sizes: Story = {
  render: () => (
    <div className="space-y-8">
      <EmptyState
        size="sm"
        title="Small empty state"
        description="This is a compact version."
      />
      <EmptyState
        size="md"
        title="Medium empty state"
        description="This is the default size."
      />
      <EmptyState
        size="lg"
        title="Large empty state"
        description="This is the full-size version for prominent displays."
      />
    </div>
  ),
}

export const Variants: Story = {
  render: () => (
    <div className="space-y-4 w-96">
      <div className="h-48 border border-border-subtle rounded-lg bg-nova-secondary/30">
        <EmptyState
          variant="default"
          title="Default variant"
          description="Standard padding and layout."
        />
      </div>
      <div className="h-48 border border-border-subtle rounded-lg bg-nova-secondary/30">
        <EmptyState
          variant="centered"
          title="Centered variant"
          description="Vertically centered within container."
        />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <EmptyState
          variant="inline"
          title="Inline variant"
          description="Reduced padding for inline use."
        />
      </div>
    </div>
  ),
}

export const CustomIcon: Story = {
  args: {
    title: 'Create a project',
    description: 'Start by creating your first project to organize your work.',
    icon: Plus,
    action: {
      label: 'New Project',
      onClick: () => {},
      variant: 'primary',
    },
  },
}

export const Presets: Story = {
  render: () => (
    <div className="space-y-4 w-80">
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noMessages" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noAgents" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noFiles" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noTasks" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noMembers" />
      </div>
      <div className="border border-border-subtle rounded-lg bg-nova-secondary/30">
        <PresetEmptyState preset="noVoice" />
      </div>
    </div>
  ),
}

export const PresetWithAction: Story = {
  render: () => (
    <div className="w-80 border border-border-subtle rounded-lg bg-nova-secondary/30">
      <PresetEmptyState
        preset="noAgents"
        action={{
          label: 'Spawn Agent',
          onClick: () => alert('Spawning agent...'),
          variant: 'primary',
        }}
      />
    </div>
  ),
}

export const PresetWithCustomText: Story = {
  render: () => (
    <div className="w-80 border border-border-subtle rounded-lg bg-nova-secondary/30">
      <PresetEmptyState
        preset="noTasks"
        title="No pending tasks"
        description="All tasks have been completed. Great job!"
        action={{
          label: 'Create New Task',
          onClick: () => {},
          variant: 'secondary',
        }}
      />
    </div>
  ),
}

export const InContext: Story = {
  render: () => (
    <div className="w-96 h-64 border border-border-subtle rounded-lg bg-nova-bg flex flex-col">
      <header className="p-3 border-b border-border-subtle bg-nova-secondary/50">
        <h3 className="text-sm font-medium text-white">Tasks</h3>
      </header>
      <div className="flex-1">
        <EmptyState
          variant="centered"
          size="md"
          title="No tasks assigned"
          description="You don't have any tasks in this project yet."
          action={{
            label: 'Create Task',
            onClick: () => {},
            icon: Plus,
            variant: 'primary',
          }}
        />
      </div>
    </div>
  ),
}
