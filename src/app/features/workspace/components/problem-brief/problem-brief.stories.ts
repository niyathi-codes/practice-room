import type { Meta, StoryObj } from '@storybook/angular';

import { modal } from '@features/problems/data/modal';
import { ProblemBrief } from './problem-brief';

const meta: Meta<ProblemBrief> = {
  title: 'Workspace/Problem brief',
  component: ProblemBrief,
  render: (args) => ({
    props: args,
    template: `<div class="max-w-sm rounded-3xl bg-surface p-5"><app-problem-brief [problem]="problem" /></div>`,
  }),
};
export default meta;

export const Modal: StoryObj<ProblemBrief> = { args: { problem: modal } };
