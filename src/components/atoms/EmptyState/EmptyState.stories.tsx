import type { Meta, StoryObj } from '@storybook/react'
import { fn, within, expect } from '@storybook/test'
import { Folder, Search, MessageSquare, Plus } from 'lucide-react'
import { EmptyState } from './EmptyState'

const meta: Meta<typeof EmptyState> = {
  title: 'Atoms/EmptyState',
  component: EmptyState,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'compact', 'card'],
    },
  },
}

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    icon: <Folder className="h-8 w-8" />,
    title: 'No items found',
    description: 'Get started by creating your first item.',
  },
}

export const Compact: Story = {
  args: {
    variant: 'compact',
    icon: <Search className="h-6 w-6" />,
    title: 'No results',
    description: 'Try a different search term.',
  },
}

export const Card: Story = {
  args: {
    variant: 'card',
    icon: <MessageSquare className="h-8 w-8" />,
    title: 'No messages yet',
    description: 'Start the conversation by sending a message.',
  },
}

export const WithAction: Story = {
  args: {
    icon: <Plus className="h-8 w-8" />,
    title: 'Create your first project',
    description: 'Projects help you organize your work and collaborate with others.',
    actionLabel: 'Create Project',
    onAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Create Project' })
    await expect(button).toBeVisible()
    await button.click()
    await expect(args.onAction).toHaveBeenCalled()
  },
}

export const IconOnly: Story = {
  args: {
    icon: <Folder className="h-8 w-8" />,
    title: 'Empty folder',
  },
}

export const TitleOnly: Story = {
  args: {
    title: 'Nothing to see here',
  },
}
