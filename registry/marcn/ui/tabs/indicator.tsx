import { useEffect, useRef } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOVE, timing } from '@/registry/marcn/lib/motion';
import { useStyles } from '@/registry/marcn/lib/theme';
import type { TabRect } from '@/registry/marcn/ui/tabs/context';
import { createStyles } from '@/registry/marcn/ui/tabs/styles';

// Slides behind the selected trigger. The first measured rect is placed, not animated.
export function TabsIndicator({ rect }: { rect: TabRect | undefined }) {
  const s = useStyles(createStyles);
  const x = useSharedValue(rect?.x ?? 0);
  const y = useSharedValue(rect?.y ?? 0);
  const width = useSharedValue(rect?.width ?? 0);
  const height = useSharedValue(rect?.height ?? 0);
  const placed = useRef(!!rect);

  useEffect(() => {
    if (!rect) return;
    if (!placed.current) {
      placed.current = true;
      x.value = rect.x;
      y.value = rect.y;
      width.value = rect.width;
      height.value = rect.height;
      return;
    }
    const config = timing(MOVE);
    x.value = withTiming(rect.x, config);
    y.value = withTiming(rect.y, config);
    width.value = withTiming(rect.width, config);
    height.value = withTiming(rect.height, config);
  }, [rect?.x, rect?.y, rect?.width, rect?.height]); // eslint-disable-line react-hooks/exhaustive-deps

  const animated = useAnimatedStyle(() => ({
    opacity: width.value > 0 ? 1 : 0,
    width: width.value,
    height: height.value,
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  return <Animated.View pointerEvents="none" testID="tabs-indicator" style={[s.layout.indicator, animated]} />;
}
