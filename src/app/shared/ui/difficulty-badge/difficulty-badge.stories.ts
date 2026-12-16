import type { Meta, StoryObj } from '@storybook/angular';

import { DifficultyBadge } from './difficulty-badge';

const meta: Meta<DifficultyBadge> = {
  title: 'Shared/Difficulty badge',
  component: DifficultyBadge,
  argTypes: { difficulty: { control: 'inline-radio', options: ['warm-up', 'classic', 'tricky'] } },
};
export default meta;

type Story = StoryObj<DifficultyBadge>;

export const WarmUp: Story = { args: { difficulty: 'warm-up' } };
export const Classic: Story = { args: { difficulty: 'classic' } };
export const Tricky: Story = { args: { difficulty: 'tricky' } };
