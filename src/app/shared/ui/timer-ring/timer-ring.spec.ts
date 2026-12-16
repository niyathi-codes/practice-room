import { TestBed } from '@angular/core/testing';

import { TimerRing } from './timer-ring';

function render(elapsedMs: number, limitMs: number) {
  const fixture = TestBed.createComponent(TimerRing);
  fixture.componentRef.setInput('elapsedMs', elapsedMs);
  fixture.componentRef.setInput('limitMs', limitMs);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('TimerRing', () => {
  it('shows the time left and a calm label for screen readers', () => {
    const el = render(5 * 60_000, 20 * 60_000);
    expect(el.textContent).toContain('15:00');
    expect(el.querySelector('[role="timer"]')?.getAttribute('aria-label')).toBe(
      'About 15 min left',
    );
  });

  it('counts up with a plus sign once over time', () => {
    const el = render(21 * 60_000 + 30_000, 20 * 60_000);
    expect(el.textContent).toContain('+01:30');
    expect(el.querySelector('[role="timer"]')?.getAttribute('aria-label')).toBe(
      'Over time by about 2 min',
    );
  });
});
