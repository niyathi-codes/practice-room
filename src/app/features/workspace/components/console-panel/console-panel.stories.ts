import type { Meta, StoryObj } from '@storybook/angular';

import { ConsolePanel } from './console-panel';

const meta: Meta<ConsolePanel> = {
  title: 'Workspace/Console panel',
  component: ConsolePanel,
  parameters: { backgrounds: { disable: true } },
  render: (args) => ({
    props: args,
    template: `<div class="h-64 rounded-3xl bg-code-bg"><app-console-panel [logs]="logs" /></div>`,
  }),
};
export default meta;

type Story = StoryObj<ConsolePanel>;

export const Empty: Story = { args: { logs: [] } };
export const WithOutput: Story = {
  args: {
    logs: [
      { id: 1, level: 'log', text: 'rating set to 3' },
      { id: 2, level: 'warn', text: 'Hover state not cleared' },
      {
        id: 3,
        level: 'error',
        text: "TypeError: Cannot read properties of null (reading 'append')",
      },
    ],
  },
};
