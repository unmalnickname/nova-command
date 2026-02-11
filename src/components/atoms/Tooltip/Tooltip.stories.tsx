import type { Meta, StoryObj } from '@storybook/react-vite'
import { Tooltip, IconTooltip } from './Tooltip'
import { Button } from '@/components/atoms/Button'
import { Settings, HelpCircle, Bell, User } from 'lucide-react'

const meta: Meta<typeof Tooltip> = {
  title: 'Atoms/Tooltip',
  component: Tooltip,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    position: {
      control: 'select',
      options: ['top', 'bottom', 'left', 'right'],
    },
    delay: {
      control: { type: 'number', min: 0, max: 1000, step: 100 },
    },
    maxWidth: {
      control: { type: 'number', min: 100, max: 400, step: 50 },
    },
  },
}

export default meta
type Story = StoryObj<typeof Tooltip>

export const Default: Story = {
  args: {
    content: 'This is a tooltip',
    position: 'top',
    delay: 200,
  },
  render: (args) => (
    <Tooltip {...args}>
      <Button>Hover me</Button>
    </Tooltip>
  ),
}

export const Positions: Story = {
  render: () => (
    <div className="flex items-center justify-center gap-8 p-16">
      <Tooltip content="Top tooltip" position="top">
        <Button variant="secondary">Top</Button>
      </Tooltip>
      <Tooltip content="Bottom tooltip" position="bottom">
        <Button variant="secondary">Bottom</Button>
      </Tooltip>
      <Tooltip content="Left tooltip" position="left">
        <Button variant="secondary">Left</Button>
      </Tooltip>
      <Tooltip content="Right tooltip" position="right">
        <Button variant="secondary">Right</Button>
      </Tooltip>
    </div>
  ),
}

export const LongContent: Story = {
  render: () => (
    <Tooltip
      content="This is a longer tooltip that demonstrates how text wrapping works when the content exceeds the maximum width."
      maxWidth={200}
    >
      <Button>Hover for details</Button>
    </Tooltip>
  ),
}

export const WithDelay: Story = {
  render: () => (
    <div className="flex gap-4">
      <Tooltip content="No delay" delay={0}>
        <Button variant="ghost">Instant</Button>
      </Tooltip>
      <Tooltip content="200ms delay" delay={200}>
        <Button variant="ghost">Normal</Button>
      </Tooltip>
      <Tooltip content="500ms delay" delay={500}>
        <Button variant="ghost">Slow</Button>
      </Tooltip>
    </div>
  ),
}

export const Disabled: Story = {
  render: () => (
    <Tooltip content="You won't see this" disabled>
      <Button>Tooltip disabled</Button>
    </Tooltip>
  ),
}

export const IconTooltips: Story = {
  render: () => (
    <div className="flex items-center gap-2 p-4 bg-nova-bg-secondary rounded-lg">
      <IconTooltip
        icon={<Settings className="w-5 h-5" />}
        label="Settings"
        onClick={() => console.log('Settings clicked')}
      />
      <IconTooltip
        icon={<HelpCircle className="w-5 h-5" />}
        label="Help"
        content="Get help with Nova Command"
      />
      <IconTooltip
        icon={<Bell className="w-5 h-5" />}
        label="Notifications"
        position="bottom"
      />
      <IconTooltip
        icon={<User className="w-5 h-5" />}
        label="Profile"
        position="bottom"
      />
    </div>
  ),
}

export const WithRichContent: Story = {
  render: () => (
    <Tooltip
      content={
        <div className="space-y-1">
          <div className="font-semibold">Agent Status</div>
          <div className="text-text-muted">Online since 2h ago</div>
          <div className="flex items-center gap-1 text-accent-success">
            <span className="w-2 h-2 rounded-full bg-accent-success" />
            Active
          </div>
        </div>
      }
      maxWidth={180}
    >
      <Button>Rich tooltip</Button>
    </Tooltip>
  ),
}

export const OnFocus: Story = {
  render: () => (
    <div className="space-y-4">
      <p className="text-text-muted text-sm">Tab to focus and see tooltip</p>
      <Tooltip content="This appears on focus too!">
        <Button>Focus me</Button>
      </Tooltip>
    </div>
  ),
}
