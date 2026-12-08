import { ReduceMotion } from 'react-native-reanimated';
import { ENTER, EXIT, MOVE, OVERLAY, SHEET, SLIDE, SLIDE_DISTANCE, scaleAt, slideAt, timing, ZOOM_FROM } from '@/registry/marcn/lib/motion';

test('every timing config follows the system Reduce Motion setting', () => {
  for (const spec of [ENTER, EXIT, MOVE, SLIDE]) {
    expect(timing(spec)).toMatchObject({ duration: spec.duration, reduceMotion: ReduceMotion.System });
  }
});

test('matches the Nova durations: 100ms overlays, 150ms state changes, 200ms sheets', () => {
  expect([ENTER.duration, EXIT.duration, MOVE.duration, SLIDE.duration]).toEqual([100, 100, 150, 200]);
  expect(OVERLAY).toEqual({ enter: ENTER, exit: EXIT });
  expect(SHEET).toEqual({ enter: SLIDE, exit: SLIDE });
});

test('zooms between 95% and 100%', () => {
  expect(scaleAt(0)).toBeCloseTo(ZOOM_FROM);
  expect(scaleAt(1)).toBe(1);
});

test('slides in from the trigger side and rests at zero', () => {
  expect(slideAt('bottom', 0)).toEqual({ x: 0, y: -SLIDE_DISTANCE });
  expect(slideAt('top', 0)).toEqual({ x: 0, y: SLIDE_DISTANCE });
  expect(slideAt('right', 0)).toEqual({ x: -SLIDE_DISTANCE, y: 0 });
  expect(slideAt('left', 0)).toEqual({ x: SLIDE_DISTANCE, y: 0 });
  expect(slideAt('top', 1)).toEqual({ x: 0, y: 0 });
});
