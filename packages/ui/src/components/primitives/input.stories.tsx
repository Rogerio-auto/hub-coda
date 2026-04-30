import type { Meta, StoryObj } from '@storybook/react';
import { Input } from './input.tsx';

const meta = {
  title: 'Primitives/Input',
  component: Input,
  tags: ['autodocs'],
  args: {
    placeholder: 'joao@coda.com',
  },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div className="w-[320px]">
      <Input {...args} />
    </div>
  ),
};

export const Invalid: Story = {
  render: (args) => (
    <div className="w-[320px] space-y-2">
      <Input {...args} invalid />
      <p className="text-xs text-[var(--color-danger)]">Email invalido.</p>
    </div>
  ),
};

export const Disabled: Story = {
  render: (args) => (
    <div className="w-[320px]">
      <Input {...args} disabled value="owner@coda.com" />
    </div>
  ),
};