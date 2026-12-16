import { provideZonelessChangeDetection } from '@angular/core';

import { applicationConfig, type Preview } from '@storybook/angular';

const preview: Preview = {
  decorators: [applicationConfig({ providers: [provideZonelessChangeDetection()] })],
  parameters: {
    // Fail on accessibility violations instead of just listing them
    a11y: { test: 'error' },
    backgrounds: {
      options: {
        petal: { name: 'Petal', value: '#fff4f7' },
        white: { name: 'White', value: '#fff' },
      },
    },
  },
  initialGlobals: { backgrounds: { value: 'petal' } },
};

export default preview;
