import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { MOVE, type MotionSpec } from '@/registry/marcn/lib/motion';

export type EasedValues = Record<string, string | number>;

const FRAME_MS = 16;

function parseColor(color: string, fallback: [number, number, number, number]) {
  const hex = /^#([0-9a-f]{3,8})$/i.exec(color.trim());
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = [...h].map((c) => c + c).join('');
    if (h.length === 6) h += 'ff';
    if (h.length === 8) {
      return [0, 2, 4, 6].map((i, n) => parseInt(h.slice(i, i + 2), 16) / (n === 3 ? 255 : 1)) as [number, number, number, number];
    }
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+))?\s*\)$/i.exec(color.trim());
  if (rgb) return [+rgb[1], +rgb[2], +rgb[3], rgb[4] === undefined ? 1 : +rgb[4]] as [number, number, number, number];
  return fallback;
}

// A transparent end borrows the other end's channels so a fade does not pass through black.
export function mixColor(from: string, to: string, t: number) {
  if (t <= 0 || from === to) return from;
  if (t >= 1) return to;
  const clear = (c: string) => c === 'transparent';
  const a = parseColor(clear(from) ? to : from, [0, 0, 0, 1]);
  const b = parseColor(clear(to) ? from : to, [0, 0, 0, 1]);
  if (clear(from)) a[3] = 0;
  if (clear(to)) b[3] = 0;
  const [r, g, bl, al] = a.map((v, i) => v + (b[i] - v) * t);
  return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(bl)},${+al.toFixed(3)})`;
}

function mix<T extends EasedValues>(from: T, to: T, t: number): T {
  const out: EasedValues = {};
  for (const key of Object.keys(to)) {
    const a = from[key];
    const b = to[key];
    out[key] = typeof a === 'number' && typeof b === 'number' ? a + (b - a) * t : mixColor(String(a), String(b), t);
  }
  return out as T;
}

const same = (a: EasedValues, b: EasedValues) => Object.keys(b).every((key) => a[key] === b[key]);

// Eases numbers and colors toward `target` in JS, so it works on any host element (a `render` target
// may not accept an Animated style). The first render shows the target as is; Reduce Motion snaps.
export function useEasedStyle<T extends EasedValues>(target: T, spec: MotionSpec = MOVE): T {
  const reduced = useReducedMotion();
  const [frame, setFrame] = useState<T>(target);
  const current = useRef<T>(target);
  const key = JSON.stringify(target);

  useEffect(() => {
    const from = current.current;
    if (reduced || same(from, target)) {
      current.current = target;
      setFrame(target);
      return;
    }
    const start = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const t = Math.min(1, (Date.now() - start) / spec.duration);
      current.current = t >= 1 ? target : mix(from, target, spec.easing(t));
      setFrame(current.current);
      if (t < 1) timer = setTimeout(tick, FRAME_MS);
    };
    timer = setTimeout(tick, FRAME_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduced, spec]);

  return reduced ? target : frame;
}
