import * as React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { SpecChecklist, SpecChecklistMini } from './SpecChecklist'
import type { ChecklistItem } from './SpecChecklist'

const meta: Meta<typeof SpecChecklist> = {
  title: 'Molecules/SpecChecklist',
  component: SpecChecklist,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div className="w-96 p-4 bg-nova-bg-secondary rounded-lg">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof SpecChecklist>

const mockChecklist: ChecklistItem[] = [
  {
    id: 'task-001',
    task: 'Create ThemeContext with light/dark modes',
    completed: true,
    completedAt: Date.now() - 1000 * 60 * 30,
    agentId: 'friday-001',
    agentName: 'Friday',
    agentAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
  },
  {
    id: 'task-002',
    task: 'Add CSS variables for both themes',
    completed: true,
    completedAt: Date.now() - 1000 * 60 * 20,
    agentId: 'friday-001',
    agentName: 'Friday',
    agentAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
  },
  {
    id: 'task-003',
    task: 'Create toggle component in Settings',
    completed: true,
    completedAt: Date.now() - 1000 * 60 * 10,
    agentId: 'friday-001',
    agentName: 'Friday',
    agentAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
  },
  {
    id: 'task-004',
    task: 'Implement localStorage persistence',
    completed: false,
    status: 'in_progress',
  },
  {
    id: 'task-005',
    task: 'Add system preference detection',
    completed: false,
    status: 'pending',
  },
  {
    id: 'task-006',
    task: 'Add transition animations',
    completed: false,
    status: 'pending',
  },
  {
    id: 'task-007',
    task: 'Write unit tests',
    completed: false,
    status: 'pending',
  },
  {
    id: 'task-008',
    task: 'Update documentation',
    completed: false,
    status: 'pending',
  },
]

export const Default: Story = {
  args: {
    items: mockChecklist,
    showAgent: false,
    showTimestamp: false,
  },
}

export const WithAgentAttribution: Story = {
  args: {
    items: mockChecklist,
    showAgent: true,
    showTimestamp: true,
  },
}

export const InProgress: Story = {
  args: {
    items: mockChecklist,
    showAgent: true,
    showTimestamp: true,
    currentIndex: 3, // Currently working on item 4
  },
}

export const AllCompleted: Story = {
  args: {
    items: mockChecklist.map((item, i) => ({
      ...item,
      completed: true,
      completedAt: Date.now() - 1000 * 60 * (mockChecklist.length - i) * 5,
    })),
    showAgent: true,
    showTimestamp: true,
  },
}

export const JustStarted: Story = {
  args: {
    items: mockChecklist.map((item, i) => ({
      ...item,
      completed: false,
      status: i === 0 ? 'in_progress' : 'pending',
    })),
    currentIndex: 0,
  },
}

export const WithBlockedItem: Story = {
  args: {
    items: [
      { ...mockChecklist[0], completed: true, completedAt: Date.now() - 1000 * 60 * 30 },
      { ...mockChecklist[1], completed: true, completedAt: Date.now() - 1000 * 60 * 20 },
      { ...mockChecklist[2], completed: false, status: 'blocked' },
      ...mockChecklist.slice(3).map((item) => ({ ...item, completed: false, status: 'pending' as const })),
    ],
    showAgent: true,
  },
}

export const PreviewMode: Story = {
  args: {
    items: mockChecklist,
    maxItems: 4,
  },
}

export const MiniProgress: Story = {
  render: () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-3 bg-nova-card rounded-lg">
        <span className="text-sm text-text-primary">Add Dark Mode</span>
        <SpecChecklistMini completed={3} total={8} />
      </div>
      <div className="flex items-center justify-between p-3 bg-nova-card rounded-lg">
        <span className="text-sm text-text-primary">Refactor API Client</span>
        <SpecChecklistMini completed={6} total={6} />
      </div>
      <div className="flex items-center justify-between p-3 bg-nova-card rounded-lg">
        <span className="text-sm text-text-primary">Fix Memory Leak</span>
        <SpecChecklistMini completed={0} total={4} />
      </div>
    </div>
  ),
}

export const LiveExecution: Story = {
  render: () => {
    const [items, setItems] = React.useState<ChecklistItem[]>(
      mockChecklist.map((item) => ({ ...item, completed: false, status: 'pending' }))
    )
    const [currentIndex, setCurrentIndex] = React.useState(0)

    React.useEffect(() => {
      const interval = setInterval(() => {
        setItems((prev) => {
          if (currentIndex >= prev.length) return prev
          return prev.map((item, i) => {
            if (i === currentIndex) {
              return {
                ...item,
                completed: true,
                completedAt: Date.now(),
                status: 'completed' as ChecklistItem['status'],
                agentName: 'Friday',
                agentAvatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
              }
            }
            if (i === currentIndex + 1) {
              return { ...item, status: 'in_progress' as ChecklistItem['status'] }
            }
            return item
          })
        })
        setCurrentIndex((prev) => prev + 1)
      }, 2000)

      return () => clearInterval(interval)
    }, [currentIndex])

    return (
      <div>
        <p className="text-xs text-text-muted mb-4">
          Watch as items complete every 2 seconds...
        </p>
        <SpecChecklist
          items={items}
          currentIndex={currentIndex}
          showAgent={true}
          showTimestamp={true}
        />
      </div>
    )
  },
}
