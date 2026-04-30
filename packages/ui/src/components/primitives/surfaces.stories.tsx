import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from './badge.tsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card.tsx';
import { Kbd } from './kbd.tsx';
import { Skeleton } from './skeleton.tsx';

const meta = {
  title: 'Primitives/Surfaces',
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Badges: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      <Badge>Neutral</Badge>
      <Badge variant="accent">Accent</Badge>
      <Badge variant="success">Success</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="danger">Danger</Badge>
      <Badge variant="info">Info</Badge>
    </div>
  ),
};

export const CardExample: Story = {
  render: () => (
    <Card className="w-[360px]">
      <CardHeader>
        <CardTitle>WABA campaign</CardTitle>
        <CardDescription>Template approved and ready to launch.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[var(--color-fg-muted)]">Launch shortcut</span>
          <Kbd>G</Kbd>
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-[72%]" />
          <Skeleton className="h-9 w-[136px]" />
        </div>
      </CardContent>
    </Card>
  ),
};