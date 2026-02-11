import type { Meta, StoryObj } from '@storybook/react-vite'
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

// ============================================
// CLAUDE-FLOW / OPENSPEC INTEGRATION STORIES
// ============================================

export const WithClaudeFlowConnected: Story = {
  args: {
    activeAgents: 12,
    totalAgents: 15,
    costPerHour: '$4.20',
    costWarning: false,
    agents: [
      {
        ...mockAgents[0],
        claudeFlowId: 'cf-agent-001',
        isExecuting: true,
        currentSpec: 'add-dark-mode',
        executionProgress: { completed: 3, total: 8 },
        runId: 'cf-run-abc123',
      },
      mockAgents[1],
      {
        ...mockAgents[2],
        claudeFlowId: 'cf-agent-003',
      },
      mockAgents[3],
    ],
    pendingTasks: 45,
    taskProgress: 75,
    estimatedCompletion: '12m',
    highPriorityTasks: 3,
    systemIntegrity: 98,
    claudeFlowMetrics: {
      connected: true,
      lastHeartbeat: Date.now() - 5000,
      activeRuns: 2,
      completedToday: 15,
      averageExecutionTime: 180,
      successRate: 94,
    },
    specsInProgress: 2,
    specsCompletedToday: 15,
    onClaudeFlowClick: () => console.log('Open Claude-Flow panel'),
  },
}

export const WithClaudeFlowDisconnected: Story = {
  args: {
    activeAgents: 8,
    totalAgents: 15,
    costPerHour: '$2.50',
    costWarning: false,
    agents: mockAgents,
    pendingTasks: 20,
    taskProgress: 45,
    estimatedCompletion: '8m',
    highPriorityTasks: 1,
    systemIntegrity: 85,
    claudeFlowMetrics: {
      connected: false,
      lastHeartbeat: Date.now() - 1000 * 60 * 5, // 5 minutes ago
      activeRuns: 0,
      completedToday: 8,
      successRate: 88,
    },
    specsInProgress: 0,
    specsCompletedToday: 8,
  },
}

export const MultipleSpecsExecuting: Story = {
  args: {
    activeAgents: 14,
    totalAgents: 15,
    costPerHour: '$8.50',
    costWarning: true,
    agents: [
      {
        id: 'a1',
        name: 'Friday',
        role: 'Developer',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
        status: 'busy',
        statusText: 'Executing spec...',
        activity: [60, 80, 90, 85, 95],
        claudeFlowId: 'cf-agent-friday',
        isExecuting: true,
        currentSpec: 'add-dark-mode',
        executionProgress: { completed: 5, total: 8 },
      },
      {
        id: 'a2',
        name: 'Nova',
        role: 'Coordinator',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova',
        status: 'busy',
        statusText: 'Executing spec...',
        activity: [70, 75, 80, 85, 90],
        claudeFlowId: 'cf-agent-nova',
        isExecuting: true,
        currentSpec: 'implement-auth',
        executionProgress: { completed: 2, total: 12 },
      },
      {
        id: 'a3',
        name: 'Shuri',
        role: 'Product',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri',
        status: 'busy',
        statusText: 'Executing spec...',
        activity: [50, 60, 70, 80, 75],
        claudeFlowId: 'cf-agent-shuri',
        isExecuting: true,
        currentSpec: 'refactor-api',
        executionProgress: { completed: 7, total: 10 },
      },
      {
        id: 'a4',
        name: 'Loki',
        role: 'Content',
        avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=loki',
        status: 'online',
        activity: [20, 20, 20, 20, 20],
        claudeFlowId: 'cf-agent-loki',
      },
    ],
    pendingTasks: 85,
    taskProgress: 60,
    estimatedCompletion: '25m',
    highPriorityTasks: 5,
    systemIntegrity: 92,
    claudeFlowMetrics: {
      connected: true,
      lastHeartbeat: Date.now() - 1000,
      activeRuns: 3,
      completedToday: 22,
      averageExecutionTime: 240,
      successRate: 96,
    },
    specsInProgress: 3,
    specsCompletedToday: 22,
  },
}
