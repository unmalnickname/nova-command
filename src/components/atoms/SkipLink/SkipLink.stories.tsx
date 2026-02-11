import type { Meta, StoryObj } from '@storybook/react-vite'
import { SkipLink } from './SkipLink'

const meta: Meta<typeof SkipLink> = {
  title: 'Atoms/SkipLink',
  component: SkipLink,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Skip Link is an accessibility component that allows keyboard users to skip repetitive navigation and jump directly to the main content. It is visually hidden until focused.',
      },
    },
  },
  tags: ['autodocs'],
  argTypes: {
    targetId: {
      control: 'text',
      description: 'The ID of the target element to skip to',
    },
    children: {
      control: 'text',
      description: 'Link text content',
    },
  },
}

export default meta
type Story = StoryObj<typeof SkipLink>

export const Default: Story = {
  args: {
    targetId: 'main-content',
    children: 'Skip to main content',
  },
  render: (args) => (
    <div className="min-h-screen bg-nova-bg">
      {/* Skip link is the first focusable element */}
      <SkipLink {...args} />
      
      {/* Mock navigation */}
      <nav className="p-4 border-b border-border-subtle bg-nova-secondary">
        <ul className="flex gap-4 text-text-muted">
          <li><a href="#" className="hover:text-white">Home</a></li>
          <li><a href="#" className="hover:text-white">About</a></li>
          <li><a href="#" className="hover:text-white">Contact</a></li>
        </ul>
      </nav>
      
      {/* Main content */}
      <main id="main-content" className="p-8" tabIndex={-1}>
        <h1 className="text-2xl font-bold text-white mb-4">Main Content</h1>
        <p className="text-text-muted">
          Press Tab to focus the skip link. It will appear at the top-left of the page.
          Press Enter to skip navigation and jump here.
        </p>
      </main>
    </div>
  ),
}

export const CustomText: Story = {
  args: {
    targetId: 'article-content',
    children: 'Jump to article',
  },
  render: (args) => (
    <div className="min-h-screen bg-nova-bg">
      <SkipLink {...args} />
      
      <header className="p-4 border-b border-border-subtle bg-nova-secondary">
        <nav className="flex gap-4 text-text-muted">
          <a href="#" className="hover:text-white">Articles</a>
          <a href="#" className="hover:text-white">Categories</a>
          <a href="#" className="hover:text-white">Tags</a>
        </nav>
      </header>
      
      <article id="article-content" className="p-8 max-w-2xl" tabIndex={-1}>
        <h1 className="text-2xl font-bold text-white mb-4">Article Title</h1>
        <p className="text-text-muted">
          This demonstrates a skip link with custom text targeting a specific article.
        </p>
      </article>
    </div>
  ),
}

export const MultipleSkipLinks: Story = {
  render: () => (
    <div className="min-h-screen bg-nova-bg">
      <SkipLink targetId="navigation" className="focus:top-4 focus:left-4">
        Skip to navigation
      </SkipLink>
      <SkipLink targetId="search" className="focus:top-4 focus:left-48">
        Skip to search
      </SkipLink>
      <SkipLink targetId="content" className="focus:top-4 focus:left-80">
        Skip to content
      </SkipLink>
      
      <div className="p-4 border-b border-border-subtle bg-nova-secondary">
        <nav id="navigation" tabIndex={-1}>
          <ul className="flex gap-4 text-text-muted">
            <li><a href="#" className="hover:text-white">Link 1</a></li>
            <li><a href="#" className="hover:text-white">Link 2</a></li>
            <li><a href="#" className="hover:text-white">Link 3</a></li>
          </ul>
        </nav>
      </div>
      
      <div className="p-4">
        <input
          id="search"
          type="search"
          placeholder="Search..."
          className="bg-nova-input border-none rounded-lg px-4 py-2 text-white"
          tabIndex={-1}
        />
      </div>
      
      <main id="content" className="p-8" tabIndex={-1}>
        <h1 className="text-xl font-bold text-white">Main Content</h1>
        <p className="text-text-muted mt-2">
          Tab through to see multiple skip links. Each one appears at a different horizontal position.
        </p>
      </main>
    </div>
  ),
}
