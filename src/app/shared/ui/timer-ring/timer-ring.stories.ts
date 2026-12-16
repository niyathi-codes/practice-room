import type { Meta, StoryObj } from '@storybook/angular';

import { TimerRing } from './timer-ring';

const meta: Meta<TimerRing> = {
  title: 'Shared/Timer ring',
  component: TimerRing,
  args: { limitMs: 20 * 60_000 },
};
export default meta;

type Story = StoryObj<TimerRing>;

export const JustStarted: Story = { args: { elapsedMs: 30_000 } };
export const Halfway: Story = { args: { elapsedMs: 10 * 60_000 } };
export const AlmostOut: Story = { args: { elapsedMs: 19 * 60_000 + 15_000 } };
export const OverTime: Story = { args: { elapsedMs: 23 * 60_000 } };
