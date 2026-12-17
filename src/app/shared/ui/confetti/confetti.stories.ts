import type { Meta, StoryObj } from '@storybook/angular';

import { Confetti } from './confetti';

const meta: Meta<Confetti> = {
  title: 'Shared/Confetti',
  component: Confetti,
  argTypes: { burst: { control: { type: 'number', min: 0 } } },
  parameters: {
    docs: { description: { component: 'Raise `burst` to fire. Off with reduced motion.' } },
  },
};
export default meta;

export const Burst: StoryObj<Confetti> = { args: { burst: 1 } };
