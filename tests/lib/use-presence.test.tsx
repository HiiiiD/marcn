import { act, renderHook } from '@testing-library/react-native';
import { ReduceMotion } from 'react-native-reanimated';
import { setReducedMotion } from '../motion';
import { EXIT } from '@/registry/marcn/lib/motion';
import { usePresence, useProgress } from '@/registry/marcn/lib/use-presence';

const OVERLAY_DURATION = EXIT.duration;

afterEach(() => jest.useRealTimers());

test('stays present for the duration after close, then unmounts', () => {
  jest.useFakeTimers();
  const hook = renderHook(({ open }: { open: boolean }) => usePresence(open), { initialProps: { open: true } });
  expect(hook.result.current).toBe(true);
  hook.rerender({ open: false });
  expect(hook.result.current).toBe(true);
  act(() => { jest.advanceTimersByTime(OVERLAY_DURATION); });
  expect(hook.result.current).toBe(false);
});

test('closed from the start is not present; opening is immediate', () => {
  const hook = renderHook(({ open }: { open: boolean }) => usePresence(open), { initialProps: { open: false } });
  expect(hook.result.current).toBe(false);
  hook.rerender({ open: true });
  expect(hook.result.current).toBe(true);
});

test('reopening during the exit animation cancels the unmount', () => {
  jest.useFakeTimers();
  const hook = renderHook(({ open }: { open: boolean }) => usePresence(open), { initialProps: { open: true } });
  hook.rerender({ open: false });
  act(() => { jest.advanceTimersByTime(OVERLAY_DURATION / 2); });
  hook.rerender({ open: true });
  act(() => { jest.advanceTimersByTime(OVERLAY_DURATION * 2); });
  expect(hook.result.current).toBe(true);
});

test('useProgress follows open', () => {
  const hook = renderHook(({ open }: { open: boolean }) => useProgress(open), { initialProps: { open: true } });
  expect(hook.result.current.value).toBe(1);
  hook.rerender({ open: false });
  expect(hook.result.current.value).toBe(0);
});

test('unmounts immediately with Reduce Motion', () => {
  setReducedMotion(true);
  jest.useFakeTimers();
  const hook = renderHook(({ open }: { open: boolean }) => usePresence(open), { initialProps: { open: true } });
  hook.rerender({ open: false });
  act(() => { jest.advanceTimersByTime(0); });
  expect(hook.result.current).toBe(false);
});

test('opens with the enter timing and closes with the exit timing, both following Reduce Motion', () => {
  const spy = jest.spyOn(require('react-native-reanimated'), 'withTiming');
  const motion = { enter: { duration: 30, easing: (t: number) => t }, exit: { duration: 70, easing: (t: number) => t } };
  const hook = renderHook(({ open }: { open: boolean }) => useProgress(open, motion), { initialProps: { open: true } });
  hook.rerender({ open: false });
  expect(spy).toHaveBeenNthCalledWith(1, 1, expect.objectContaining({ duration: 30, reduceMotion: ReduceMotion.System }));
  expect(spy).toHaveBeenNthCalledWith(2, 0, expect.objectContaining({ duration: 70, reduceMotion: ReduceMotion.System }));
  spy.mockRestore();
});
