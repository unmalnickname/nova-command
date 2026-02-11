import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from '@storybook/test'
import { Input, SearchInput, Textarea } from './Input'
import { Mail, Eye, Send, Hash } from 'lucide-react'
import { useState } from 'react'

/**
 * Input Behavior Contract
 * 
 * ## Expected Behaviors
 * - **Typing**: Updates value on user input
 * - **Focus**: Shows focus ring, places cursor in input
 * - **Disabled**: Prevents input, shows reduced opacity
 * - **Icons**: Start/end icons positioned correctly, don't block input
 * - **Validation**: Supports native HTML validation attributes
 * 
 * ## Accessibility Requirements
 * - Must have associated label (via aria-label, aria-labelledby, or <label>)
 * - Must show visible focus state
 * - Placeholder must not replace label
 * - Error states must be announced (aria-invalid, aria-describedby)
 */
const meta: Meta<typeof Input> = {
  title: 'Atoms/Input',
  component: Input,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'ghost'],
      description: 'Visual style variant affecting border and background',
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'default' },
      },
    },
    inputSize: {
      control: 'select',
      options: ['sm', 'md', 'lg', 'xl'],
      description: 'Height and padding size variant',
      table: {
        category: 'Appearance',
        defaultValue: { summary: 'md' },
      },
    },
    disabled: {
      control: 'boolean',
      description: 'Prevents user interaction and reduces opacity',
      table: {
        category: 'State',
        defaultValue: { summary: 'false' },
      },
    },
    placeholder: {
      control: 'text',
      description: 'Placeholder text shown when input is empty',
      table: {
        category: 'Content',
      },
    },
    type: {
      control: 'select',
      options: ['text', 'password', 'email', 'number', 'search', 'tel', 'url'],
      description: 'HTML input type',
      table: {
        category: 'Behavior',
        defaultValue: { summary: 'text' },
      },
    },
    startIcon: {
      description: 'Icon element displayed at the start of the input',
      table: {
        category: 'Appearance',
      },
    },
    endIcon: {
      description: 'Icon element displayed at the end of the input',
      table: {
        category: 'Appearance',
      },
    },
    onChange: {
      description: 'Change event handler called when value changes',
      table: {
        category: 'Events',
      },
    },
    onFocus: {
      description: 'Focus event handler called when input receives focus',
      table: {
        category: 'Events',
      },
    },
    onBlur: {
      description: 'Blur event handler called when input loses focus',
      table: {
        category: 'Events',
      },
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'Text input component with multiple variants, sizes, and icon support. Built on native input element for full accessibility.',
      },
    },
  },
}

export default meta
type Story = StoryObj<typeof Input>

export const Default: Story = {
  args: {
    placeholder: 'Enter message...',
    variant: 'default',
  },
}

export const Outline: Story = {
  args: {
    placeholder: 'Enter message...',
    variant: 'outline',
  },
}

export const Ghost: Story = {
  args: {
    placeholder: 'Search...',
    variant: 'ghost',
  },
}

export const WithStartIcon: Story = {
  args: {
    placeholder: 'Email address',
    startIcon: <Mail className="h-4 w-4" />,
  },
}

export const WithEndIcon: Story = {
  args: {
    placeholder: 'Password',
    type: 'password',
    endIcon: <Eye className="h-4 w-4 cursor-pointer hover:text-text-primary transition-colors" />,
  },
}

export const WithBothIcons: Story = {
  args: {
    placeholder: 'Channel name',
    startIcon: <Hash className="h-4 w-4" />,
    endIcon: <Send className="h-4 w-4 cursor-pointer hover:text-accent-primary transition-colors" />,
  },
}

export const Disabled: Story = {
  args: {
    placeholder: 'Disabled input',
    disabled: true,
  },
}

export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-col gap-4 w-80">
      <Input inputSize="sm" placeholder="Small input" />
      <Input inputSize="md" placeholder="Medium input" />
      <Input inputSize="lg" placeholder="Large input" />
      <Input inputSize="xl" placeholder="Extra large input" />
    </div>
  ),
}

export const SearchInputDefault: Story = {
  render: () => {
    const [value, setValue] = useState('')
    return (
      <div className="w-80">
        <SearchInput
          placeholder="Search logs or agents..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onClear={() => setValue('')}
        />
      </div>
    )
  },
}

export const TextareaDefault: Story = {
  render: () => (
    <div className="w-96">
      <Textarea placeholder="Enter agent directive..." rows={4} />
    </div>
  ),
}

export const ChatInput: Story = {
  render: () => (
    <div className="w-full max-w-2xl bg-nova-bg-secondary p-4 rounded-lg">
      <div className="relative">
        <Input
          placeholder="Message #general-ops"
          className="pr-20"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <button className="p-1.5 text-text-muted hover:text-text-primary transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </button>
          <button className="p-1.5 text-text-muted hover:text-accent-primary transition-colors">
            <Send className="h-5 w-5" />
          </button>
        </div>
      </div>
      <p className="text-xs text-text-muted mt-2">Use @ to mention an agent • Use / for commands</p>
    </div>
  ),
}

// Behavior Testing Stories

/**
 * Tests that typing updates the input value
 */
export const TypingBehavior: Story = {
  args: {
    placeholder: 'Type something...',
    'aria-label': 'Test input',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox')
    
    // Type into the input
    await userEvent.type(input, 'Hello Nova')
    
    // Verify value was updated
    await expect(input).toHaveValue('Hello Nova')
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that typing into the input updates its value correctly.',
      },
    },
  },
}

/**
 * Tests focus behavior
 */
export const FocusBehavior: Story = {
  args: {
    placeholder: 'Focus me',
    'aria-label': 'Focus test input',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox')
    
    // Focus the input
    await input.focus()
    await expect(input).toHaveFocus()
    
    // Verify focus ring class is present
    await expect(input).toHaveClass('focus-visible:outline-none')
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that the input can be focused and shows focus styles.',
      },
    },
  },
}

/**
 * Tests that disabled input prevents typing
 */
export const DisabledPreventsInput: Story = {
  args: {
    placeholder: 'Cannot type here',
    disabled: true,
    'aria-label': 'Disabled test input',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox')
    
    // Verify disabled state
    await expect(input).toBeDisabled()
    
    // Attempt to type (should not work)
    await userEvent.type(input, 'This should not appear')
    
    // Verify value is still empty
    await expect(input).toHaveValue('')
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that typing is prevented when the input is disabled.',
      },
    },
  },
}

/**
 * Tests input with icons positioning
 */
export const IconPositioning: Story = {
  args: {
    placeholder: 'With icons',
    startIcon: <Mail className="h-4 w-4" data-testid="start-icon" />,
    endIcon: <Eye className="h-4 w-4" data-testid="end-icon" />,
    'aria-label': 'Icon test input',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('textbox')
    
    // Verify input has padding for icons (pl-10 and pr-10 classes)
    await expect(input).toHaveClass('pl-10')
    await expect(input).toHaveClass('pr-10')
    
    // Type to verify input still works with icons
    await userEvent.type(input, 'Test with icons')
    await expect(input).toHaveValue('Test with icons')
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that icons are positioned correctly and input remains functional.',
      },
    },
  },
}

/**
 * Tests clear functionality in SearchInput
 */
export const SearchInputClearBehavior: Story = {
  render: () => {
    const [value, setValue] = useState('Search query')
    return (
      <div className="w-80">
        <SearchInput
          placeholder="Search..."
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onClear={() => setValue('')}
        />
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const input = canvas.getByRole('searchbox')
    
    // Verify initial value
    await expect(input).toHaveValue('Search query')
    
    // Find and click clear button
    const clearButton = canvas.getByRole('button')
    await userEvent.click(clearButton)
    
    // Verify input is cleared
    await expect(input).toHaveValue('')
  },
  parameters: {
    docs: {
      description: {
        story: 'Verifies that the clear button in SearchInput clears the input value.',
      },
    },
  },
}
