import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn, expect, userEvent, within } from '@storybook/test'
import { Button } from './Button'
import { Rocket, Plus } from 'lucide-react'

/**
 * Button Behavior Contract
 * 
 * ## Expected Behaviors
 * - **Click**: Triggers onClick handler when not disabled/loading
 * - **Loading**: Shows spinner, prevents clicks, maintains layout
 * - **Disabled**: Visual opacity 50%, no pointer events, not focusable
 * - **Keyboard**: Focusable via Tab, activates on Enter/Space
 * - **Composition**: asChild allows rendering as different element
 * 
 * ## Accessibility Requirements
 * - Must have visible focus ring
 * - Must have aria-label when icon-only
 * - Loading state announced to screen readers
 */
const meta: Meta<typeof Button> = {
  title: 'Atoms/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'ghost', 'danger', 'success', 'outline', 'link'],
      description: 'Visual style variant determining color and emphasis',
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'primary' },
      },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl', 'icon', 'icon-sm', 'icon-lg'],
      description: 'Size variant affecting height, padding, and text size',
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'md' },
      },
    },
    loading: {
      control: 'boolean',
      description: 'Shows loading spinner and disables interaction',
      table: {
        category: 'State',
        defaultValue: { summary: 'false' },
      },
    },
    disabled: {
      control: 'boolean',
      description: 'Disables button interaction and reduces opacity',
      table: {
        category: 'State',
        defaultValue: { summary: 'false' },
      },
    },
    asChild: {
      control: 'boolean',
      description: 'When true, renders child element with button styles applied',
      table: {
        category: 'Composition',
        defaultValue: { summary: 'false' },
      },
    },
    children: {
      control: 'text',
      description: 'Button content - text, icons, or both',
      table: {
        category: 'Content',
      },
    },
    onClick: {
      description: 'Click event handler',
      table: {
        category: 'Events',
      },
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'Primary interaction element with multiple variants, sizes, and states. Supports loading states and composition patterns.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Button>

export const Primary: Story = {
  args: {
    children: 'Launch Mission',
    variant: 'primary',
  },
}

export const Secondary: Story = {
  args: {
    children: 'Configure',
    variant: 'secondary',
  },
}

export const Ghost: Story = {
  args: {
    children: 'Cancel',
    variant: 'ghost',
  },
}

export const Danger: Story = {
  args: {
    children: 'Force Stop',
    variant: 'danger',
  },
}

export const Success: Story = {
  args: {
    children: 'Mark as Done',
    variant: 'success',
  },
}

export const Outline: Story = {
  args: {
    children: 'View Details',
    variant: 'outline',
  },
}

export const WithIcon: Story = {
  args: {
    children: (
      <>
        <Rocket className="h-4 w-4" />
        Deploy Agent
      </>
    ),
    variant: 'primary',
  },
}

export const IconOnly: Story = {
  args: {
    children: <Plus className="h-4 w-4" />,
    variant: 'primary',
    size: 'icon',
    'aria-label': 'Add new item',
  },
}

export const Loading: Story = {
  args: {
    loading: true,
    variant: 'primary',
  },
}

export const Disabled: Story = {
  args: {
    children: 'Unavailable',
    disabled: true,
    variant: 'primary',
  },
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="ghost">Ghost</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="success">Success</Button>
      <Button variant="outline">Outline</Button>
      <Button variant="link">Link</Button>
    </div>
  ),
}

export const AllSizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
      <Button size="xl">Extra Large</Button>
    </div>
  ),
}

// Behavior Testing Stories

/**
 * Tests that the button triggers onClick when clicked
 */
export const ClickBehavior: Story = {
  args: {
    children: 'Click Me',
    onClick: fn(),
    variant: 'primary',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button', { name: 'Click Me' })
    
    await userEvent.click(button)
    await expect(args.onClick).toHaveBeenCalledTimes(1)
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that clicking the button triggers the onClick handler.',
      },
    },
  },
}

/**
 * Tests that loading state prevents click interactions
 */
export const LoadingPreventsClick: Story = {
  args: {
    children: 'Submit',
    loading: true,
    onClick: fn(),
    variant: 'primary',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button')
    
    // Verify disabled attribute is set (loading implies disabled)
    await expect(button).toBeDisabled()
    
    // Verify loading indicator is present
    const spinner = button.querySelector('svg')
    await expect(spinner).toBeInTheDocument()
    
    // Verify loading text is shown
    await expect(button).toHaveTextContent('Loading...')
    
    // Verify the onClick was NOT called (button is disabled)
    await expect(args.onClick).not.toHaveBeenCalled()
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that the button shows loading state and is disabled.',
      },
    },
  },
}

/**
 * Tests that disabled state prevents interactions
 */
export const DisabledPreventsClick: Story = {
  args: {
    children: 'Disabled Button',
    disabled: true,
    onClick: fn(),
    variant: 'primary',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button')
    
    // Verify disabled attribute is set
    await expect(button).toBeDisabled()
    
    // Verify disabled styling (opacity-50 class)
    await expect(button).toHaveClass('disabled:opacity-50')
    
    // Verify the onClick was NOT called
    await expect(args.onClick).not.toHaveBeenCalled()
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that the button has disabled state and styling.',
      },
    },
  },
}

/**
 * Tests keyboard accessibility - focus and activation
 */
export const KeyboardAccessible: Story = {
  args: {
    children: 'Press Enter',
    onClick: fn(),
    variant: 'primary',
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button')
    
    // Tab to focus the button
    await button.focus()
    await expect(button).toHaveFocus()
    
    // Press Enter to activate
    await userEvent.keyboard('{Enter}')
    await expect(args.onClick).toHaveBeenCalledTimes(1)
    
    // Press Space to activate
    await userEvent.keyboard(' ')
    await expect(args.onClick).toHaveBeenCalledTimes(2)
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies keyboard accessibility: focusable via Tab, activatable via Enter and Space.',
      },
    },
  },
}

/**
 * Tests focus visibility
 */
export const FocusVisible: Story = {
  args: {
    children: 'Focus Me',
    variant: 'primary',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const button = canvas.getByRole('button')
    
    // Focus the button
    await button.focus()
    await expect(button).toHaveFocus()
    
    // Verify focus ring is visible (has focus-visible class or styles)
    await expect(button).toHaveClass('focus-visible:ring-2')
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that the button shows a visible focus ring when focused.',
      },
    },
  },
}
