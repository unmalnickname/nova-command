import * as React from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { DelegationModal } from './DelegationModal'
import type { Agent } from './DelegationModal'

const meta: Meta<typeof DelegationModal> = {
  title: 'Organisms/DelegationModal',
  component: DelegationModal,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
}

export default meta
type Story = StoryObj<typeof DelegationModal>

const mockAgents: Agent[] = [
  {
    id: 'friday-001',
    name: 'Friday',
    role: 'Strategic Analysis AI',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=friday',
    status: 'online',
    specialties: ['frontend', 'react', 'typescript'],
  },
  {
    id: 'nova-001',
    name: 'Nova',
    role: 'Lead Coordinator',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=nova',
    status: 'online',
    specialties: ['architecture', 'planning'],
  },
  {
    id: 'shuri-001',
    name: 'Shuri',
    role: 'Product Manager AI',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=shuri',
    status: 'busy',
    specialties: ['product', 'ux'],
  },
  {
    id: 'loki-001',
    name: 'Loki',
    role: 'Content Creator AI',
    avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=loki',
    status: 'offline',
    specialties: ['content', 'documentation'],
  },
]

const mockSpec = {
  changeId: 'add-dark-mode',
  title: 'Add Dark Mode to Settings',
  status: 'draft' as const,
  summary: 'Implement a dark mode toggle in the settings page that allows users to switch between light and dark themes.',
  requirements: [
    { id: 'req-001', description: 'Toggle switch in settings page', priority: 'must' as const, status: 'pending' as const },
    { id: 'req-002', description: 'Persist preference to localStorage', priority: 'must' as const, status: 'pending' as const },
    { id: 'req-003', description: 'Respect system preference on first visit', priority: 'should' as const, status: 'pending' as const },
    { id: 'req-004', description: 'Smooth transition animation', priority: 'could' as const, status: 'pending' as const },
  ],
  checklist: [
    { id: 'task-001', task: 'Create ThemeContext with light/dark modes', completed: false },
    { id: 'task-002', task: 'Add CSS variables for both themes', completed: false },
    { id: 'task-003', task: 'Create toggle component in Settings', completed: false },
    { id: 'task-004', task: 'Implement localStorage persistence', completed: false },
    { id: 'task-005', task: 'Add system preference detection', completed: false },
    { id: 'task-006', task: 'Add transition animations', completed: false },
    { id: 'task-007', task: 'Write unit tests', completed: false },
    { id: 'task-008', task: 'Update documentation', completed: false },
  ],
}

const mockTask = {
  id: 'task-dark-mode-001',
  title: 'Add dark mode to settings',
  description: 'Implement a dark mode toggle in the settings page',
}

export const ReviewSpec: Story = {
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    spec: mockSpec,
    agents: mockAgents,
    recommendedAgentId: 'friday-001',
    onDelegate: (agentId) => console.log('Delegate to:', agentId),
    onRequestChanges: () => console.log('Request changes'),
  },
}

export const GeneratingSpec: Story = {
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    agents: mockAgents,
    isGeneratingSpec: true,
    onDelegate: (agentId) => console.log('Delegate to:', agentId),
  },
}

export const SingleAgentAvailable: Story = {
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    spec: mockSpec,
    agents: [mockAgents[0]], // Only Friday available
    onDelegate: (agentId) => console.log('Delegate to:', agentId),
  },
}

export const NoAgentsAvailable: Story = {
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: mockTask,
    spec: mockSpec,
    agents: mockAgents.map((a) => ({ ...a, status: 'offline' as const })),
    onDelegate: (agentId) => console.log('Delegate to:', agentId),
  },
}

export const ComplexSpec: Story = {
  args: {
    isOpen: true,
    onClose: () => console.log('Close'),
    task: {
      id: 'task-complex-001',
      title: 'Implement full authentication system',
      description: 'Add OAuth2, JWT, and session management',
    },
    spec: {
      changeId: 'implement-auth-system',
      title: 'Implement Full Authentication System',
      status: 'draft' as const,
      summary: 'Complete authentication system with OAuth2 providers, JWT tokens, and session management.',
      requirements: [
        { id: 'req-001', description: 'OAuth2 with Google', priority: 'must' as const, status: 'pending' as const },
        { id: 'req-002', description: 'OAuth2 with GitHub', priority: 'must' as const, status: 'pending' as const },
        { id: 'req-003', description: 'JWT access tokens', priority: 'must' as const, status: 'pending' as const },
        { id: 'req-004', description: 'Refresh token rotation', priority: 'must' as const, status: 'pending' as const },
        { id: 'req-005', description: 'Session management', priority: 'must' as const, status: 'pending' as const },
        { id: 'req-006', description: 'Rate limiting', priority: 'must' as const, status: 'pending' as const },
        { id: 'req-007', description: 'CSRF protection', priority: 'should' as const, status: 'pending' as const },
        { id: 'req-008', description: 'MFA support', priority: 'could' as const, status: 'pending' as const },
      ],
      checklist: Array.from({ length: 15 }, (_, i) => ({
        id: `task-${i + 1}`,
        task: `Implementation step ${i + 1}`,
        completed: false,
      })),
    },
    agents: mockAgents,
    recommendedAgentId: 'nova-001',
    onDelegate: (agentId) => console.log('Delegate to:', agentId),
    onRequestChanges: () => console.log('Request changes'),
  },
}

export const DelegationFlow: Story = {
  render: () => {
    const [isOpen, setIsOpen] = React.useState(true)
    const [delegatedTo, setDelegatedTo] = React.useState<string | null>(null)

    if (delegatedTo) {
      const agent = mockAgents.find((a) => a.id === delegatedTo)
      return (
        <div className="flex items-center justify-center h-screen bg-nova-bg">
          <div className="text-center">
            <div className="text-6xl mb-4">🚀</div>
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Task Delegated to {agent?.name}!
            </h2>
            <p className="text-text-muted mb-4">
              The agent will now execute the specification.
            </p>
            <button
              onClick={() => {
                setDelegatedTo(null)
                setIsOpen(true)
              }}
              className="text-accent-cyan hover:underline"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }

    return (
      <div className="h-screen bg-nova-bg">
        <DelegationModal
          isOpen={isOpen}
          onClose={() => setIsOpen(false)}
          task={mockTask}
          spec={mockSpec}
          agents={mockAgents}
          recommendedAgentId="friday-001"
          onDelegate={(agentId) => {
            setIsOpen(false)
            setTimeout(() => setDelegatedTo(agentId), 300)
          }}
          onRequestChanges={() => alert('Requesting changes to spec...')}
        />

        {!isOpen && (
          <div className="flex items-center justify-center h-full">
            <button
              onClick={() => setIsOpen(true)}
              className="px-4 py-2 bg-accent-cyan text-white rounded-lg"
            >
              Open Delegation Modal
            </button>
          </div>
        )}
      </div>
    )
  },
}
