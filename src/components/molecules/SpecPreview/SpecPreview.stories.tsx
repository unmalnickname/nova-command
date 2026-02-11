import type { Meta, StoryObj } from '@storybook/react-vite'
import { SpecPreview, SpecPreviewCompact } from './SpecPreview'
import type { SpecRequirement, SpecChecklistItem } from './SpecPreview'

const meta: Meta<typeof SpecPreview> = {
  title: 'Molecules/SpecPreview',
  component: SpecPreview,
  tags: ['autodocs'],
  argTypes: {
    status: {
      control: 'select',
      options: ['draft', 'approved', 'in_progress', 'completed', 'rejected', 'archived'],
    },
    variant: {
      control: 'select',
      options: ['default', 'expanded', 'compact'],
    },
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
}

export default meta
type Story = StoryObj<typeof SpecPreview>

const mockRequirements: SpecRequirement[] = [
  { id: 'req-001', description: 'Toggle switch in settings page', priority: 'must', status: 'pending' },
  { id: 'req-002', description: 'Persist preference to localStorage', priority: 'must', status: 'pending' },
  { id: 'req-003', description: 'Respect system preference on first visit', priority: 'should', status: 'pending' },
  { id: 'req-004', description: 'Smooth transition animation', priority: 'could', status: 'pending' },
]

const mockChecklist: SpecChecklistItem[] = [
  { id: 'task-001', task: 'Create ThemeContext with light/dark modes', completed: false },
  { id: 'task-002', task: 'Add CSS variables for both themes', completed: false },
  { id: 'task-003', task: 'Create toggle component in Settings', completed: false },
  { id: 'task-004', task: 'Implement localStorage persistence', completed: false },
  { id: 'task-005', task: 'Add system preference detection', completed: false },
  { id: 'task-006', task: 'Add transition animations', completed: false },
  { id: 'task-007', task: 'Write unit tests', completed: false },
  { id: 'task-008', task: 'Update documentation', completed: false },
]

export const Draft: Story = {
  args: {
    changeId: 'add-dark-mode',
    title: 'Add Dark Mode to Settings',
    status: 'draft',
    summary: 'Implement a dark mode toggle in the settings page that allows users to switch between light and dark themes.',
    requirements: mockRequirements,
    checklist: mockChecklist,
    createdAt: Date.now() - 1000 * 60 * 30, // 30 min ago
    expanded: false,
    onToggleExpand: () => console.log('Toggle expand'),
    onApprove: () => console.log('Approve'),
    onReject: () => console.log('Reject'),
    onViewFull: () => console.log('View full'),
  },
}

export const DraftExpanded: Story = {
  args: {
    ...Draft.args,
    expanded: true,
  },
}

export const Approved: Story = {
  args: {
    changeId: 'add-user-auth',
    title: 'Implement User Authentication Flow',
    status: 'approved',
    summary: 'Add OAuth2 authentication with Google and GitHub providers.',
    requirements: mockRequirements.map((r) => ({ ...r, status: 'pending' as const })),
    checklist: mockChecklist,
    createdAt: Date.now() - 1000 * 60 * 60, // 1 hour ago
  },
}

export const InProgress: Story = {
  args: {
    changeId: 'refactor-api-client',
    title: 'Refactor API Client Module',
    status: 'in_progress',
    summary: 'Consolidate API calls into a unified client with better error handling.',
    requirements: [
      { id: 'req-001', description: 'Unified error handling', priority: 'must', status: 'implemented' },
      { id: 'req-002', description: 'Request retry logic', priority: 'must', status: 'implemented' },
      { id: 'req-003', description: 'Request caching', priority: 'should', status: 'pending' },
    ],
    checklist: [
      { id: 'task-001', task: 'Create ApiClient class', completed: true, completedAt: Date.now() - 1000 * 60 * 10 },
      { id: 'task-002', task: 'Implement error interceptor', completed: true, completedAt: Date.now() - 1000 * 60 * 5 },
      { id: 'task-003', task: 'Add retry mechanism', completed: true, completedAt: Date.now() - 1000 * 60 * 2 },
      { id: 'task-004', task: 'Migrate existing calls', completed: false },
      { id: 'task-005', task: 'Add request caching', completed: false },
      { id: 'task-006', task: 'Write integration tests', completed: false },
    ],
    createdAt: Date.now() - 1000 * 60 * 120, // 2 hours ago
    expanded: true,
  },
}

export const InProgressCompact: Story = {
  args: {
    ...InProgress.args,
    expanded: false,
  },
}

export const Completed: Story = {
  args: {
    changeId: 'fix-memory-leak',
    title: 'Fix Memory Leak in Worker Threads',
    status: 'completed',
    summary: 'Identified and fixed memory leak in background worker threads.',
    requirements: [
      { id: 'req-001', description: 'Identify leak source', priority: 'must', status: 'verified' },
      { id: 'req-002', description: 'Implement fix', priority: 'must', status: 'verified' },
      { id: 'req-003', description: 'Add memory monitoring', priority: 'should', status: 'implemented' },
    ],
    checklist: [
      { id: 'task-001', task: 'Profile memory usage', completed: true },
      { id: 'task-002', task: 'Identify leak in event listeners', completed: true },
      { id: 'task-003', task: 'Add cleanup on worker termination', completed: true },
      { id: 'task-004', task: 'Verify fix with stress test', completed: true },
    ],
    createdAt: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
  },
}

export const Rejected: Story = {
  args: {
    changeId: 'add-feature-flags',
    title: 'Add Feature Flag System',
    status: 'rejected',
    summary: 'Proposed feature flag system using environment variables.',
    requirements: mockRequirements.slice(0, 2),
    checklist: mockChecklist.slice(0, 3),
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
  },
}

export const Archived: Story = {
  args: {
    changeId: 'update-deps-jan-2026',
    title: 'January 2026 Dependency Updates',
    status: 'archived',
    summary: 'Monthly dependency update batch.',
    checklist: mockChecklist.slice(0, 4).map((c) => ({ ...c, completed: true })),
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 30, // 30 days ago
  },
}

export const CompactList: Story = {
  render: () => (
    <div className="space-y-2">
      <SpecPreviewCompact
        changeId="add-dark-mode"
        title="Add Dark Mode to Settings"
        status="draft"
        onClick={() => console.log('Click draft')}
      />
      <SpecPreviewCompact
        changeId="refactor-api"
        title="Refactor API Client Module"
        status="in_progress"
        progress={50}
        onClick={() => console.log('Click in progress')}
      />
      <SpecPreviewCompact
        changeId="fix-memory"
        title="Fix Memory Leak in Worker Threads"
        status="completed"
        onClick={() => console.log('Click completed')}
      />
      <SpecPreviewCompact
        changeId="add-auth"
        title="Implement User Authentication"
        status="approved"
        onClick={() => console.log('Click approved')}
      />
    </div>
  ),
}

export const SpecWorkflow: Story = {
  render: () => (
    <div className="space-y-4">
      <h3 className="text-sm font-medium text-text-muted">Spec Workflow Example</h3>

      <div className="space-y-3">
        <p className="text-xs text-text-muted">1. User requests: "@Friday add dark mode"</p>
        <SpecPreview
          changeId="add-dark-mode"
          title="Add Dark Mode to Settings"
          status="draft"
          summary="Implement a dark mode toggle in the settings page."
          requirements={mockRequirements}
          checklist={mockChecklist}
          createdAt={Date.now()}
          expanded={true}
          onApprove={() => alert('Spec approved! Agent will start working.')}
          onReject={() => alert('Request changes to the spec.')}
          onViewFull={() => alert('Opening full spec view...')}
        />
      </div>
    </div>
  ),
}
