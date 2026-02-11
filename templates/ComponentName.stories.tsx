import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn, expect, userEvent, within } from '@storybook/test'
import { ComponentName } from './ComponentName'

/**
 * ComponentName Behavior Contract
 * 
 * ## Expected Behaviors
 * - **Behavior 1**: Description of expected behavior
 * - **Behavior 2**: Description of expected behavior
 * - **Behavior 3**: Description of expected behavior
 * 
 * ## Accessibility Requirements
 * - Must be keyboard navigable
 * - Must have visible focus state
 * - Must have appropriate ARIA attributes
 * 
 * ## Usage Guidelines
 * - When to use this component
 * - Best practices
 * - Common pitfalls to avoid
 */
const meta: Meta<typeof ComponentName> = {
  title: 'Category/ComponentName',
  component: ComponentName,
  tags: ['autodocs'],
  argTypes: {
    // Primary props with descriptions
    variant: {
      control: 'select',
      options: ['option1', 'option2', 'option3'],
      description: 'Description of what this prop controls',
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'option1' },
      },
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
      description: 'Size variant affecting dimensions',
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'md' },
      },
    },
    // State props
    disabled: {
      control: 'boolean',
      description: 'Prevents user interaction',
      table: {
        category: 'State',
        defaultValue: { summary: 'false' },
      },
    },
    loading: {
      control: 'boolean',
      description: 'Shows loading state',
      table: {
        category: 'State',
        defaultValue: { summary: 'false' },
      },
    },
    // Event handlers
    onAction: {
      description: 'Callback when action occurs',
      table: {
        category: 'Events',
      },
    },
    // Content
    children: {
      control: 'text',
      description: 'Component content',
      table: {
        category: 'Content',
      },
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'Brief description of the component and its purpose.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof ComponentName>

// ============================================================================
// VISUAL STORIES - Showcase different visual states
// ============================================================================

export const Default: Story = {
  args: {
    children: 'Default Content',
    variant: 'option1',
  },
}

export const VariantOption2: Story = {
  args: {
    children: 'Option 2 Content',
    variant: 'option2',
  },
}

export const VariantOption3: Story = {
  args: {
    children: 'Option 3 Content',
    variant: 'option3',
  },
}

export const Small: Story = {
  args: {
    children: 'Small Size',
    size: 'sm',
  },
}

export const Large: Story = {
  args: {
    children: 'Large Size',
    size: 'lg',
  },
}

export const Disabled: Story = {
  args: {
    children: 'Disabled State',
    disabled: true,
  },
}

export const Loading: Story = {
  args: {
    children: 'Loading State',
    loading: true,
  },
}

export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <ComponentName variant="option1">Option 1</ComponentName>
      <ComponentName variant="option2">Option 2</ComponentName>
      <ComponentName variant="option3">Option 3</ComponentName>
    </div>
  ),
}

export const AllSizes: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <ComponentName size="sm">Small</ComponentName>
      <ComponentName size="md">Medium</ComponentName>
      <ComponentName size="lg">Large</ComponentName>
    </div>
  ),
}

// ============================================================================
// BEHAVIOR TEST STORIES - Verify component behavior
// ============================================================================

/**
 * Tests basic interaction behavior
 */
export const ClickBehavior: Story = {
  args: {
    children: 'Click Me',
    onAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const element = canvas.getByRole('button') // Adjust role as needed
    
    await userEvent.click(element)
    await expect(args.onAction).toHaveBeenCalledTimes(1)
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that clicking triggers the onAction handler.',
      },
    },
  },
}

/**
 * Tests that disabled state prevents interaction
 */
export const DisabledPreventsInteraction: Story = {
  args: {
    children: 'Disabled',
    disabled: true,
    onAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const element = canvas.getByRole('button') // Adjust role as needed
    
    // Verify disabled state
    await expect(element).toBeDisabled()
    
    // Attempt to interact
    await userEvent.click(element)
    
    // Should NOT be called when disabled
    await expect(args.onAction).not.toHaveBeenCalled()
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that interaction is prevented when disabled.',
      },
    },
  },
}

/**
 * Tests keyboard accessibility
 */
export const KeyboardAccessible: Story = {
  args: {
    children: 'Press Enter',
    onAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const element = canvas.getByRole('button') // Adjust role as needed
    
    // Focus the element
    await element.focus()
    await expect(element).toHaveFocus()
    
    // Activate with Enter
    await userEvent.keyboard('{Enter}')
    await expect(args.onAction).toHaveBeenCalledTimes(1)
    
    // Activate with Space (if applicable)
    // await userEvent.keyboard(' ')
    // await expect(args.onAction).toHaveBeenCalledTimes(2)
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies keyboard accessibility: focusable and activatable.',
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
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const element = canvas.getByRole('button') // Adjust role as needed
    
    // Focus the element
    await element.focus()
    await expect(element).toHaveFocus()
    
    // Verify focus styles (adjust class name as needed)
    await expect(element).toHaveClass('focus-visible:ring-2')
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies visible focus ring when focused via keyboard.',
      },
    },
  },
}

/**
 * Tests loading state behavior
 */
export const LoadingState: Story = {
  args: {
    children: 'Loading',
    loading: true,
    onAction: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement)
    const element = canvas.getByRole('button') // Adjust role as needed
    
    // Attempt to click while loading
    await userEvent.click(element)
    
    // Should NOT be called when loading
    await expect(args.onAction).not.toHaveBeenCalled()
    
    // Verify loading indicator (adjust selector as needed)
    // const spinner = element.querySelector('[data-loading-indicator]')
    // await expect(spinner).toBeInTheDocument()
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that loading state prevents interaction.',
      },
    },
  },
}
