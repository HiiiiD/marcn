import { Easing, ReduceMotion, type WithTimingConfig } from 'react-native-reanimated';

export type MotionSpec = { duration: number; easing: (t: number) => number };
export type Motion = { enter: MotionSpec; exit: MotionSpec };

// CSS `ease` and `ease-in-out`, the defaults of tw-animate-css and Tailwind's transitions.
const EASE = Easing.bezierFn(0.25, 0.1, 0.25, 1);
const EASE_IN_OUT = Easing.bezierFn(0.42, 0, 0.58, 1);
// Tailwind's `transition-*` curve.
const STANDARD = Easing.bezierFn(0.4, 0, 0.2, 1);

// Same 100ms as shadcn Nova's `animate-in`/`animate-out` on dialogs, popovers and menus.
export const ENTER: MotionSpec = { duration: 100, easing: EASE };
export const EXIT: MotionSpec = { duration: 100, easing: EASE };
// State changes of a mounted element (Tailwind `transition`, 150ms).
export const MOVE: MotionSpec = { duration: 150, easing: STANDARD };
// Sheets slide with `duration-200 ease-in-out`, both ways.
export const SLIDE: MotionSpec = { duration: 200, easing: EASE_IN_OUT };

export const OVERLAY: Motion = { enter: ENTER, exit: EXIT };
export const SHEET: Motion = { enter: SLIDE, exit: SLIDE };

export const ZOOM_FROM = 0.95;
// Nova's `slide-in-from-*-2` is 0.5rem.
export const SLIDE_DISTANCE = 8;

export function timing(spec: MotionSpec): WithTimingConfig {
  return { duration: spec.duration, easing: spec.easing, reduceMotion: ReduceMotion.System };
}

export function scaleAt(progress: number) {
  'worklet';
  return ZOOM_FROM + (1 - ZOOM_FROM) * progress;
}

// Offset of a surface that slides in from its trigger side; zero at progress 1.
export function slideAt(side: 'top' | 'bottom' | 'left' | 'right', progress: number) {
  'worklet';
  const away = (1 - progress) * SLIDE_DISTANCE;
  if (side === 'bottom') return { x: 0, y: 0 - away };
  if (side === 'top') return { x: 0, y: away };
  if (side === 'right') return { x: 0 - away, y: 0 };
  return { x: away, y: 0 };
}
