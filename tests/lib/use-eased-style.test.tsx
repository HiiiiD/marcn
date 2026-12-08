import { act, renderHook } from '@testing-library/react-native';
import { MOVE } from '@/registry/marcn/lib/motion';
import { mixColor, useEasedStyle } from '@/registry/marcn/lib/use-eased-style';
import { setReducedMotion } from '../motion';

afterEach(() => jest.useRealTimers());

const run = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });

test('shows the target on first render without animating', () => {
  jest.useFakeTimers();
  const hook = renderHook(() => useEasedStyle({ opacity: 0.5, borderColor: '#ffffff' }));
  expect(hook.result.current).toEqual({ opacity: 0.5, borderColor: '#ffffff' });
  run(MOVE.duration * 2);
  expect(hook.result.current).toEqual({ opacity: 0.5, borderColor: '#ffffff' });
});

test('eases numbers and colors, then lands exactly on the target', () => {
  jest.useFakeTimers();
  const hook = renderHook(({ t }: { t: { opacity: number; borderColor: string } }) => useEasedStyle(t), {
    initialProps: { t: { opacity: 1, borderColor: '#000000' } },
  });
  hook.rerender({ t: { opacity: 0, borderColor: '#ffffff' } });
  expect(hook.result.current.opacity).toBe(1);
  run(MOVE.duration / 2);
  expect(hook.result.current.opacity).toBeGreaterThan(0);
  expect(hook.result.current.opacity).toBeLessThan(1);
  expect(hook.result.current.borderColor).toMatch(/^rgba\(/);
  run(MOVE.duration);
  expect(hook.result.current).toEqual({ opacity: 0, borderColor: '#ffffff' });
});

test('Reduce Motion changes the value instantly', () => {
  setReducedMotion(true);
  const hook = renderHook(({ n }: { n: number }) => useEasedStyle({ opacity: n }), { initialProps: { n: 1 } });
  hook.rerender({ n: 0.2 });
  expect(hook.result.current).toEqual({ opacity: 0.2 });
});

test('mixColor blends hex and rgb, and fades from transparent without going dark', () => {
  expect(mixColor('#000000', '#ffffff', 0.5)).toBe('rgba(128,128,128,1)');
  expect(mixColor('rgb(0, 0, 0)', 'rgb(100, 100, 100)', 0.5)).toBe('rgba(50,50,50,1)');
  expect(mixColor('transparent', '#f5f5f5', 0.5)).toBe('rgba(245,245,245,0.5)');
  expect(mixColor('#f5f5f5', 'transparent', 0.5)).toBe('rgba(245,245,245,0.5)');
  expect(mixColor('#111', '#222', 0)).toBe('#111');
});
