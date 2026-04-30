import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './button.tsx';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog.tsx';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './sheet.tsx';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip.tsx';

const meta = {
  title: 'Primitives/Overlays',
  tags: ['autodocs'],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const DialogExample: Story = {
  render: () => (
    <Dialog>
      <DialogTrigger asChild>
        <Button>Open dialog</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Publish landing page</DialogTitle>
          <DialogDescription>
            This action will make the page publicly available at the tenant domain.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="secondary">Cancel</Button>
          <Button>Publish</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  ),
};

export const SheetExample: Story = {
  render: () => (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="secondary">Open sheet</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Lead quick edit</SheetTitle>
          <SheetDescription>
            Update the most important lead fields without leaving the listing.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-3 text-sm text-[var(--color-fg-muted)]">
          <p>Phone normalization</p>
          <p>Tags</p>
          <p>Owner</p>
        </div>
      </SheetContent>
    </Sheet>
  ),
};

export const TooltipExample: Story = {
  render: () => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost">Hover me</Button>
        </TooltipTrigger>
        <TooltipContent>Launches the command palette.</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ),
};