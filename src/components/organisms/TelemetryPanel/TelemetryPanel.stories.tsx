import type { Meta, StoryObj } from '@storybook/react'
import { TelemetryPanel } from './TelemetryPanel'
import type { Agent } from './TelemetryPanel'

const meta: Meta<typeof TelemetryPanel> = {
  title: 'Organisms/TelemetryPanel',
  component: TelemetryPanel,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ height: '700px', display: 'flex', justifyContent: 'flex-end' }}>
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof TelemetryPanel>

const mockAgents: Agent[] = [
  {
    id: 'a1',
    name: 'Research-Bot-01',
    role: 'Analyst',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=research',
    status: 'online',
    statusText: 'Thinking...',
    activity: [30, 60, 45, 80, 50],
  },
  {
    id: 'a2',
    name: 'Coder-X',
    role: 'Dev',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=coder',
    status: 'idle',
    activity: [20, 20, 20, 20, 20],
  },
  {
    id: 'a3',
    name: 'Copy-Writer-Alpha',
    role: 'Writer',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=writer',
    status: 'busy',
    statusText: 'High Latency',
    activity: [90, 85, 95, 80, 90],
  },
  {
    id: 'a4',
    name: 'Market-Gpt-4',
    role: 'Marketing',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=market',
    status: 'offline',
  },
]

export const Default: Story = {
  args: {
    activeAgents: 12,
    totalAgents: 15,
    costPerHour: '$4.20',
    costWarning: false,
    agents: mockAgents,
    pendingTasks: 45,
    taskProgress: 75,
    estimatedCompletion: '12m',
    highPriorityTasks: 3,
    systemIntegrity: 98,
  },
}

export const CostWarning: Story = {
  args: {
    activeAgents: 14,
    totalAgents: 15,
    costPerHour: '$12.50',
    costWarning: true,
    agents: mockAgents,
    pendingTasks: 120,
    taskProgress: 35,
    estimatedCompletion: '45m',
    highPriorityTasks: 8,
    systemIntegrity: 92,
  },
}

export const AllOffline: Story = {
  args: {
    activeAgents: 0,
    totalAgents: 15,
    costPerHour: '$0.00',
    costWarning: false,
    agents: mockAgents.map(a => ({ ...a, status: 'offline' as const })),
    pendingTasks: 0,
    taskProgress: 0,
    estimatedCompletion: '-',
    highPriorityTasks: 0,
    systemIntegrity: 100,
  },
}
