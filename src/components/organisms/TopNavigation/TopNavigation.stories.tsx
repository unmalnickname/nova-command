import type { Meta, StoryObj } from '@storybook/react-vite'
import { TopNavigation, TabNavigation } from './TopNavigation'
import { Home, Settings, Users, FileText } from 'lucide-react'
import { useState } from 'react'

const meta: Meta<typeof TopNavigation> = {
  title: 'Organisms/TopNavigation',
  component: TopNavigation,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['pills', 'tabs', 'underline'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    showIcons: {
      control: 'boolean',
    },
    centered: {
      control: 'boolean',
    },
  },
}

export default meta
type Story = StoryObj<typeof TopNavigation>

// Note: TopNavigation requires NavigationContext, so we show a simplified version
export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: 'TopNavigation requires NavigationContext to function. This is a placeholder showing the component structure.',
      },
    },
  },
  render: () => (
    <div className="p-8 bg-nova-bg rounded-lg">
      <p className="text-text-muted text-sm mb-4">
        TopNavigation requires NavigationContext. Use TabNavigation for standalone usage.
      </p>
    </div>
  ),
}

// TabNavigation stories (doesn't require context)
export const TabNavigationPills: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('projects')
    const tabs = [
      { id: 'overview', label: 'Overview' },
      { id: 'projects', label: 'Projects' },
      { id: 'tasks', label: 'Tasks' },
      { id: 'settings', label: 'Settings' },
    ]
    
    return (
      <TabNavigation
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="pills"
      />
    )
  },
}

export const TabNavigationTabs: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('code')
    const tabs = [
      { id: 'write', label: 'Write' },
      { id: 'preview', label: 'Preview' },
      { id: 'code', label: 'Code' },
    ]
    
    return (
      <div className="w-80 border-b border-border-subtle">
        <TabNavigation
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="tabs"
        />
      </div>
    )
  },
}

export const TabNavigationUnderline: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('details')
    const tabs = [
      { id: 'details', label: 'Details' },
      { id: 'activity', label: 'Activity' },
      { id: 'comments', label: 'Comments' },
      { id: 'files', label: 'Files' },
    ]
    
    return (
      <TabNavigation
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="underline"
      />
    )
  },
}

export const TabNavigationWithIcons: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('home')
    const tabs = [
      { id: 'home', label: 'Home', icon: Home },
      { id: 'projects', label: 'Projects', icon: FileText },
      { id: 'team', label: 'Team', icon: Users },
      { id: 'settings', label: 'Settings', icon: Settings },
    ]
    
    return (
      <TabNavigation
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="pills"
        showIcons
      />
    )
  },
}

export const TabNavigationSizes: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('tab1')
    const tabs = [
      { id: 'tab1', label: 'Small' },
      { id: 'tab2', label: 'Medium' },
      { id: 'tab3', label: 'Large' },
    ]
    
    return (
      <div className="space-y-6">
        <TabNavigation
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="pills"
          size="sm"
        />
        <TabNavigation
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="pills"
          size="md"
        />
        <TabNavigation
          tabs={tabs}
          activeTab={activeTab}
          onChange={setActiveTab}
          variant="pills"
          size="lg"
        />
      </div>
    )
  },
}

export const TabNavigationDisabled: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('active')
    const tabs = [
      { id: 'active', label: 'Active' },
      { id: 'disabled', label: 'Disabled', disabled: true },
      { id: 'another', label: 'Another' },
    ]
    
    return (
      <TabNavigation
        tabs={tabs}
        activeTab={activeTab}
        onChange={setActiveTab}
        variant="pills"
      />
    )
  },
}

export const TabNavigationAllVariants: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('overview')
    const tabs = [
      { id: 'overview', label: 'Overview', icon: Home },
      { id: 'projects', label: 'Projects', icon: FileText },
      { id: 'team', label: 'Team', icon: Users },
    ]
    
    return (
      <div className="space-y-8">
        <div>
          <h4 className="text-text-muted text-sm mb-3">Pills</h4>
          <TabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            variant="pills"
            showIcons
          />
        </div>
        
        <div>
          <h4 className="text-text-muted text-sm mb-3">Tabs</h4>
          <div className="border-b border-border-subtle">
            <TabNavigation
              tabs={tabs}
              activeTab={activeTab}
              onChange={setActiveTab}
              variant="tabs"
              showIcons
            />
          </div>
        </div>
        
        <div>
          <h4 className="text-text-muted text-sm mb-3">Underline</h4>
          <TabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            variant="underline"
            showIcons
          />
        </div>
      </div>
    )
  },
}

export const InContext: Story = {
  render: () => {
    const [activeTab, setActiveTab] = useState('details')
    const tabs = [
      { id: 'details', label: 'Details' },
      { id: 'activity', label: 'Activity', badge: 5 },
      { id: 'comments', label: 'Comments' },
    ]
    
    return (
      <div className="w-96 border border-border-subtle rounded-lg bg-nova-bg overflow-hidden">
        <header className="p-4 border-b border-border-subtle">
          <h3 className="text-white font-medium mb-4">Task #123</h3>
          <TabNavigation
            tabs={tabs}
            activeTab={activeTab}
            onChange={setActiveTab}
            variant="tabs"
            size="sm"
          />
        </header>
        <div className="p-4">
          <p className="text-text-muted text-sm">
            Active tab: <span className="text-white">{activeTab}</span>
          </p>
        </div>
      </div>
    )
  },
}
