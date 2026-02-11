import type { Meta, StoryObj } from '@storybook/react-vite'
import { VisuallyHidden } from './VisuallyHidden'
import { Button } from '@/components/atoms/Button'
import { Search, Menu, Bell, User } from 'lucide-react'

const meta: Meta<typeof VisuallyHidden> = {
  title: 'Atoms/VisuallyHidden',
  component: VisuallyHidden,
  parameters: {
    layout: 'centered',
    docs: {
      description: {
        component: 'VisuallyHidden hides content visually while keeping it accessible to screen readers. Use this for icon-only buttons, additional context for screen reader users, or form labels that are visually implied but not shown.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    as: {
      control: 'select',
      options: ['span', 'div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
      description: 'Element to render as',
    },
  },
}

export default meta
type Story = StoryObj<typeof VisuallyHidden>

export const Default: Story = {
  args: {
    children: 'This text is visually hidden but accessible to screen readers',
  },
}

export const IconButtonWithLabel: Story = {
  render: () => (
    <div className="flex gap-2">
      <Button variant="ghost" size="icon" aria-label="Search">
        <Search className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" aria-label="Menu">
        <Menu className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon" aria-label="Notifications">
        <Bell className="h-5 w-5" />
      </Button>
      <Button variant="ghost" size="icon">
        <User className="h-5 w-5" />
        <VisuallyHidden>User profile</VisuallyHidden>
      </Button>
    </div>
  ),
}

export const WithVisuallyHiddenContext: Story = {
  render: () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-white font-medium mb-2">With Context</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent-primary rounded-lg text-white">
          <Bell className="h-4 w-4" />
          <span>3</span>
          <VisuallyHidden>unread notifications</VisuallyHidden>
        </button>
      </div>
      
      <div>
        <h3 className="text-white font-medium mb-2">Without Context (less accessible)</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-nova-input rounded-lg text-white">
          <Bell className="h-4 w-4" />
          <span>3</span>
        </button>
      </div>
    </div>
  ),
}

export const DifferentElements: Story = {
  render: () => (
    <div className="space-y-4">
      <div>
        <h4 className="text-text-muted text-sm mb-1">As span (default)</h4>
        <VisuallyHidden as="span">Hidden span content</VisuallyHidden>
        <span className="text-white">Visible text</span>
      </div>
      
      <div>
        <h4 className="text-text-muted text-sm mb-1">As heading</h4>
        <VisuallyHidden as="h2">Section heading for screen readers</VisuallyHidden>
        <p className="text-white">Content under the hidden heading</p>
      </div>
      
      <div>
        <h4 className="text-text-muted text-sm mb-1">As paragraph</h4>
        <VisuallyHidden as="p">Additional context that sighted users don't need but screen reader users benefit from.</VisuallyHidden>
        <p className="text-white">Main visible content</p>
      </div>
    </div>
  ),
}

export const TableWithHeaders: Story = {
  render: () => (
    <table className="w-full text-left">
      <thead>
        <tr className="border-b border-border-subtle">
          <th className="py-2 px-4 text-text-muted font-medium">
            Agent
            <VisuallyHidden as="span"> name</VisuallyHidden>
          </th>
          <th className="py-2 px-4 text-text-muted font-medium">
            Status
            <VisuallyHidden as="span"> indicator</VisuallyHidden>
          </th>
          <th className="py-2 px-4 text-text-muted font-medium text-right">
            Tasks
            <VisuallyHidden as="span"> count</VisuallyHidden>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr className="border-b border-border-subtle">
          <td className="py-2 px-4 text-white">Friday</td>
          <td className="py-2 px-4">
            <span className="flex items-center gap-2 text-accent-success">
              <span className="w-2 h-2 rounded-full bg-accent-success" />
              Online
            </span>
          </td>
          <td className="py-2 px-4 text-white text-right">12</td>
        </tr>
        <tr>
          <td className="py-2 px-4 text-white">Nova</td>
          <td className="py-2 px-4">
            <span className="flex items-center gap-2 text-accent-warning">
              <span className="w-2 h-2 rounded-full bg-accent-warning" />
              Idle
            </span>
          </td>
          <td className="py-2 px-4 text-white text-right">5</td>
        </tr>
      </tbody>
    </table>
  ),
}

export const FormExample: Story = {
  render: () => (
    <form className="space-y-4 w-80">
      <div>
        <label className="flex items-center gap-2">
          <input type="checkbox" className="rounded border-border-subtle bg-nova-input" />
          <span className="text-white">I agree to the terms</span>
          <VisuallyHidden as="span">and conditions</VisuallyHidden>
        </label>
      </div>
      
      <div className="relative">
        <VisuallyHidden as="span">
          Search agents
        </VisuallyHidden>
        <input
          id="search-input"
          type="text"
          placeholder="Search..."
          className="w-full bg-nova-input border-none rounded-lg pl-10 pr-4 py-2 text-white"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
      </div>
    </form>
  ),
}
