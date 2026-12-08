import { useEffect, useState } from 'react';
import { useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { OVERLAY, timing, type Motion } from '@/registry/marcn/lib/motion';

// Timer-driven like Collapsible, so unmount stays JS-only and testable.
export function usePresence(open: boolean, motion: Motion = OVERLAY) {
  const reduced = useReducedMotion();
  const duration = reduced ? 0 : motion.exit.duration;
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const timer = setTimeout(() => setMounted(false), duration);
    return () => clearTimeout(timer);
  }, [open, duration]);
  return open || mounted;
}

// Opens with the enter timing and closes with the exit timing.
export function useProgress(open: boolean, motion: Motion = OVERLAY) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withTiming(open ? 1 : 0, timing(open ? motion.enter : motion.exit));
  }, [open, motion, progress]);
  return progress;
}
