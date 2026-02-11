import * as React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { AgentStream, AgentStreamCompact } from './AgentStream'
import type { StreamEvent } from './AgentStream'

const meta: Meta<typeof AgentStream> = {
  title: 'Organisms/AgentStream',
  component: AgentStream,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-[500px]">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof AgentStream>

const mockAgent = {
  id: 'friday-001',
  name: 'Friday',
  avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
  status: 'processing' as const,
}

const mockSpec = {
  changeId: 'add-dark-mode',
  title: 'Add Dark Mode to Settings',
  checklistCompleted: 3,
  checklistTotal: 8,
}

const mockEvents: StreamEvent[] = [
  {
    id: 'e1',
    timestamp: Date.now() - 1000 * 60 * 5,
    type: 'info',
    content: 'Starting task execution...',
  },
  {
    id: 'e2',
    timestamp: Date.now() - 1000 * 60 * 4.5,
    type: 'action',
    content: 'Creating ThemeContext.tsx',
    metadata: { file: 'src/contexts/ThemeContext.tsx' },
  },
  {
    id: 'e3',
    timestamp: Date.now() - 1000 * 60 * 4,
    type: 'result',
    content: 'Created ThemeContext with light/dark modes',
  },
  {
    id: 'e4',
    timestamp: Date.now() - 1000 * 60 * 3.5,
    type: 'progress',
    content: 'Checklist item 1/8 completed',
  },
  {
    id: 'e5',
    timestamp: Date.now() - 1000 * 60 * 3,
    type: 'action',
    content: 'Updating globals.css with theme variables',
    metadata: { file: 'src/styles/globals.css', line: 45 },
  },
  {
    id: 'e6',
    timestamp: Date.now() - 1000 * 60 * 2.5,
    type: 'result',
    content: 'Added CSS custom properties for light and dark themes',
  },
  {
    id: 'e7',
    timestamp: Date.now() - 1000 * 60 * 2,
    type: 'progress',
    content: 'Checklist item 2/8 completed',
  },
  {
    id: 'e8',
    timestamp: Date.now() - 1000 * 60 * 1.5,
    type: 'action',
    content: 'Creating ToggleTheme component',
    metadata: { file: 'src/components/ToggleTheme.tsx' },
  },
  {
    id: 'e9',
    timestamp: Date.now() - 1000 * 60,
    type: 'result',
    content: 'Toggle component implemented with animation',
  },
  {
    id: 'e10',
    timestamp: Date.now() - 1000 * 30,
    type: 'progress',
    content: 'Checklist item 3/8 completed',
  },
]

export const Running: Story = {
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: mockSpec,
    status: 'running',
    events: mockEvents,
    startedAt: Date.now() - 1000 * 60 * 5,
    onPauseResume: () => console.log('Pause'),
    onStop: () => console.log('Stop'),
    onViewFull: () => console.log('View full'),
  },
}

export const Paused: Story = {
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: { ...mockSpec, checklistCompleted: 5 },
    status: 'paused',
    events: mockEvents,
    startedAt: Date.now() - 1000 * 60 * 10,
    onPauseResume: () => console.log('Resume'),
    onStop: () => console.log('Stop'),
  },
}

export const Completed: Story = {
  args: {
    agent: { ...mockAgent, status: 'online' as const },
    runId: 'cf-run-abc123def456',
    spec: { ...mockSpec, checklistCompleted: 8 },
    status: 'completed',
    events: [
      ...mockEvents,
      {
        id: 'e11',
        timestamp: Date.now(),
        type: 'result',
        content: 'All checklist items completed successfully!',
      },
    ],
    startedAt: Date.now() - 1000 * 60 * 15,
    onViewFull: () => console.log('View full'),
  },
}

export const WithError: Story = {
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: mockSpec,
    status: 'error',
    events: [
      ...mockEvents.slice(0, 5),
      {
        id: 'e-error',
        timestamp: Date.now() - 1000 * 60,
        type: 'error',
        content: 'Failed to write file: Permission denied',
        metadata: { file: 'src/styles/globals.css' },
      },
    ],
    startedAt: Date.now() - 1000 * 60 * 5,
    onStop: () => console.log('Stop'),
  },
}

export const Idle: Story = {
  args: {
    agent: { ...mockAgent, status: 'online' as const },
    runId: 'cf-run-pending',
    status: 'idle',
    events: [],
    onViewFull: () => console.log('View full'),
  },
}

export const Collapsed: Story = {
  args: {
    agent: mockAgent,
    runId: 'cf-run-abc123def456',
    spec: mockSpec,
    status: 'running',
    events: mockEvents,
    startedAt: Date.now() - 1000 * 60 * 5,
    collapsed: true,
    onToggleCollapse: () => console.log('Toggle'),
  },
}

export const CompactList: Story = {
  render: () => (
    <div className="space-y-2">
      <AgentStreamCompact
        agentName="Friday"
        agentAvatar="https://api.dicebear.com/7.x/bottts/svg?seed=friday"
        status="running"
        progress={{ completed: 3, total: 8 }}
        onClick={() => console.log('Click Friday')}
      />
      <AgentStreamCompact
        agentName="Nova"
        agentAvatar="https://api.dicebear.com/7.x/bottts/svg?seed=nova"
        status="completed"
        progress={{ completed: 5, total: 5 }}
        onClick={() => console.log('Click Nova')}
      />
      <AgentStreamCompact
        agentName="Shuri"
        agentAvatar="https://api.dicebear.com/7.x/bottts/svg?seed=shuri"
        status="idle"
        onClick={() => console.log('Click Shuri')}
      />
    </div>
  ),
}

export const LiveStream: Story = {
  render: () => {
    const [events, setEvents] = React.useState<StreamEvent[]>([
      {
        id: 'e1',
        timestamp: Date.now(),
        type: 'info',
        content: 'Starting task execution...',
      },
    ])
    const [progress, setProgress] = React.useState({ completed: 0, total: 5 })

    React.useEffect(() => {
      const actions = [
        'Analyzing codebase structure...',
        'Creating component file...',
        'Writing TypeScript interfaces...',
        'Adding styles...',
        'Running linter...',
        'Component created successfully!',
      ]

      let actionIndex = 0
      const interval = setInterval(() => {
        if (actionIndex >= actions.length) {
          clearInterval(interval)
          return
        }

        const newEvent: StreamEvent = {
          id: `e${Date.now()}`,
          timestamp: Date.now(),
          type: actionIndex === actions.length - 1 ? 'result' : actionIndex % 2 === 0 ? 'action' : 'progress',
          content: actions[actionIndex],
        }

        setEvents((prev) => [...prev, newEvent])

        if (actionIndex % 2 === 1 && progress.completed < progress.total) {
          setProgress((prev) => ({ ...prev, completed: prev.completed + 1 }))
        }

        actionIndex++
      }, 1500)

      return () => clearInterval(interval)
    }, [progress.completed, progress.total])

    return (
      <AgentStream
        agent={mockAgent}
        runId="cf-run-live-demo"
        spec={{
          changeId: 'demo-task',
          title: 'Demo Live Execution',
          ...progress,
          checklistCompleted: progress.completed,
          checklistTotal: progress.total,
        }}
        status={progress.completed === progress.total ? 'completed' : 'running'}
        events={events}
        startedAt={Date.now()}
        onPauseResume={() => console.log('Pause')}
        onStop={() => console.log('Stop')}
      />
    )
  },
}
