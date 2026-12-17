import { TestBed } from '@angular/core/testing';

import { ThemeService } from './theme-service';

describe('ThemeService', () => {
  beforeEach(() => localStorage.clear());

  it('follows the system by default', () => {
    const service = TestBed.inject(ThemeService);
    expect(service.preference()).toBe('system');
    TestBed.tick();
    expect(['light', 'dark']).toContain(document.documentElement.dataset['theme']);
  });

  it('applies and remembers a chosen theme', () => {
    const service = TestBed.inject(ThemeService);
    service.preference.set('dark');
    TestBed.tick();
    expect(service.theme()).toBe('dark');
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(localStorage.getItem('practice-room:theme')).toBe('dark');

    service.preference.set('light');
    TestBed.tick();
    expect(document.documentElement.dataset['theme']).toBe('light');
  });
});
