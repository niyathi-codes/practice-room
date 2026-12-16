import type { Meta, StoryObj } from '@storybook/angular';

import { Logo } from './logo';

const meta: Meta<Logo> = { title: 'Shared/Logo', component: Logo };
export default meta;

export const Default: StoryObj<Logo> = {};
export const Large: StoryObj<Logo> = { args: { sizeClass: 'h-20 w-20' } };
