import type { Meta, StoryObj } from '@storybook/react-vite'
import { Skeleton, TextSkeleton, AvatarSkeleton, CardSkeleton, AgentCardSkeleton } from './Skeleton'

const meta: Meta<typeof Skeleton> = {
  title: 'Atoms/Skeleton',
  component: Skeleton,
  parameters: { layout: 'padded', backgrounds: { default: 'dark', values: [{ name: 'dark', value: '#18191c' }] } },
  tags: ['autodocs'],
}

export default meta
type Story = StoryObj<typeof Skeleton>

export const Default: Story = { args: { width: 200, height: 20, variant: 'text', animate: true } }

export const Variants: Story = {
  render: () => (
    <div className="space-y-4">
      <div><p className="text-text-muted text-sm mb-2">Text</p><Skeleton variant="text" width={200} height={16} /></div>
      <div><p className="text-text-muted text-sm mb-2">Circular</p><Skeleton variant="circular" width={48} height={48} /></div>
      <div><p className="text-text-muted text-sm mb-2">Rounded</p><Skeleton variant="rounded" width={200} height={100} /></div>
    </div>
  ),
}

export const TextLines: Story = {
  render: () => (
    <div className="space-y-6 max-w-md">
      <TextSkeleton lines={2} />
      <TextSkeleton lines={4} lastLineWidth="40%" />
    </div>
  ),
}

export const Avatars: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <AvatarSkeleton size="xs" />
      <AvatarSkeleton size="sm" />
      <AvatarSkeleton size="md" />
      <AvatarSkeleton size="lg" />
      <AvatarSkeleton size="xl" />
    </div>
  ),
}

export const Cards: Story = {
  render: () => (
    <div className="space-y-4 max-w-md">
      <CardSkeleton />
      <CardSkeleton showActions />
      <CardSkeleton showAvatar={false} lines={3} />
    </div>
  ),
}

export const AgentCards: Story = {
  render: () => (
    <div className="space-y-3 max-w-sm">
      <AgentCardSkeleton />
      <AgentCardSkeleton />
      <AgentCardSkeleton />
    </div>
  ),
}
