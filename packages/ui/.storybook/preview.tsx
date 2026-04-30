import type { Preview } from '@storybook/react';
import type { CSSProperties, ReactNode } from 'react';
import '../src/theme/styles.css';

const lightThemeVars: CSSProperties = {
  '--color-bg': 'oklch(0.985 0.002 260)',
  '--color-surface-1': 'oklch(1 0 0)',
  '--color-surface-2': 'oklch(0.97 0.004 260)',
  '--color-surface-3': 'oklch(0.94 0.006 260)',
  '--color-border': 'oklch(0.84 0.01 260 / 0.55)',
  '--color-border-strong': 'oklch(0.73 0.012 260 / 0.7)',
  '--color-fg': 'oklch(0.22 0.01 260)',
  '--color-fg-muted': 'oklch(0.42 0.012 260)',
  '--color-fg-subtle': 'oklch(0.55 0.01 260)',
} as CSSProperties;

function StorySurface({ children, theme }: { children: ReactNode; theme: 'dark' | 'light' }) {
  return (
    <div
      style={theme === 'light' ? lightThemeVars : undefined}
      className="min-h-screen bg-[var(--color-bg)] text-[var(--color-fg)]"
    >
      <div className="min-h-screen p-6">{children}</div>
    </div>
  );
}

const preview: Preview = {
  globalTypes: {
    theme: {
      name: 'Theme',
      description: 'Theme preview mode',
      defaultValue: 'dark',
      toolbar: {
        icon: 'mirror',
        items: [
          { value: 'dark', title: 'Dark' },
          { value: 'light', title: 'Light' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    layout: 'centered',
    controls: {
      expanded: true,
    },
    backgrounds: {
      disable: true,
    },
  },
  decorators: [
    (Story, context) => {
      const theme = context.globals.theme === 'light' ? 'light' : 'dark';
      return (
        <StorySurface theme={theme}>
          <Story />
        </StorySurface>
      );
    },
  ],
};

export default preview;