import type { Meta, StoryObj } from '@storybook/angular';

import { ChecksPanel } from './checks-panel';

const meta: Meta<ChecksPanel> = {
  title: 'Workspace/Checks panel',
  component: ChecksPanel,
  args: { total: 4, checking: false },
};
export default meta;

type Story = StoryObj<ChecksPanel>;

export const NotRunYet: Story = { args: { results: null } };
export const Running: Story = { args: { results: null, checking: true } };
export const SomeFailing: Story = {
  args: {
    results: [
      { name: 'Shows five stars', passed: true },
      { name: 'Stars are buttons', passed: true },
      {
        name: 'Clicking the third star fills three',
        passed: false,
        message: 'Expected 3 filled stars',
      },
      { name: 'Shows the rating as text', passed: false, message: 'Expected "4 out of 5"' },
    ],
  },
};
export const AllPassing: Story = {
  args: {
    results: [
      { name: 'Shows five stars', passed: true },
      { name: 'Stars are buttons', passed: true },
      { name: 'Clicking the third star fills three', passed: true },
      { name: 'Shows the rating as text', passed: true },
    ],
  },
};
