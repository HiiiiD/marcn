import { useEffect, useRef, type ComponentRef, type Ref } from 'react';
import type { View, ViewProps } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOVE, timing } from '@/registry/marcn/lib/motion';
import { renderElement, type RenderProp } from '@/registry/marcn/lib/render';
import { useStyles } from '@/registry/marcn/lib/theme';
import { useProgress } from '@/registry/marcn/ui/progress/context';
import { createStyles } from '@/registry/marcn/ui/progress/styles';

export type ProgressIndicatorProps = ViewProps & { render?: RenderProp<ViewProps>; ref?: Ref<ComponentRef<typeof View>> };

export function ProgressIndicator({ render, style, ...props }: ProgressIndicatorProps) {
  const s = useStyles(createStyles);
  const { value, min, max } = useProgress();
  // Indeterminate has no fill, like Base UI (no width on the indicator).
  const pct = value === null || max <= min ? 0 : ((value - min) / (max - min)) * 100;
  const width = useSharedValue(pct);
  const previous = useRef(pct);

  useEffect(() => {
    if (render || previous.current === pct) return;
    previous.current = pct;
    width.value = value === null ? 0 : withTiming(pct, timing(MOVE));
  }, [pct, value, render]); // eslint-disable-line react-hooks/exhaustive-deps

  const animated = useAnimatedStyle(() => ({ width: `${width.value}%` }));
  // A rendered element may not accept an animated style, so the render path gets a static width.
  const fill = render ? { width: `${pct}%` as const } : animated;
  return renderElement(Animated.View, render, { testID: 'progress-indicator', style: [s.indicator, fill, style], ...props } as ViewProps);
}
