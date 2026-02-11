import type { Preview } from '@storybook/react-vite'
import '../src/styles/globals.css'

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'nova-dark',
      values: [
        { name: 'nova-dark', value: '#0f0f0f' },
        { name: 'nova-secondary', value: '#18191c' },
        { name: 'light', value: '#ffffff' },
      ],
    },
    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
      expanded: true, // Show all controls expanded by default
    },
    a11y: {
      test: 'todo'
    },
    docs: {
      toc: true, // Enable table of contents
      source: {
        state: 'open', // Show source code by default
      },
    },
  },
};

export default preview;
