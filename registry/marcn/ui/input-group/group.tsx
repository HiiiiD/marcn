import { useEffect, useMemo, useRef, type ComponentRef } from 'react';
import type { TextInput } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOVE, timing } from '@/registry/marcn/lib/motion';
import { useStyles, useTheme } from '@/registry/marcn/lib/theme';
import { GroupContext } from '@/registry/marcn/ui/input-group/context';
import { createStyles } from '@/registry/marcn/ui/input-group/styles';
import type { InputGroupProps } from '@/registry/marcn/ui/input-group/types';

export function InputGroup({ disabled = false, style, ...props }: InputGroupProps) {
  const s = useStyles(createStyles);
  const { colors } = useTheme();
  const focus = useSharedValue(0);
  const error = useSharedValue(0);
  const mounted = useRef(false);
  const controlRef = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => {
    mounted.current = true;
  }, []);
  const value = useMemo(() => {
    // A control reports `aria-invalid` from its mount effect, which runs before the group's: settle without easing.
    const ease = (sv: typeof focus, on: boolean) => {
      sv.value = mounted.current ? withTiming(on ? 1 : 0, timing(MOVE)) : on ? 1 : 0;
    };
    return {
      disabled,
      controlRef,
      setFocused: (on: boolean) => ease(focus, on),
      setInvalid: (on: boolean) => ease(error, on),
    };
  }, [disabled, focus, error]);
  const border = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      error.value,
      [0, 1],
      [interpolateColor(focus.value, [0, 1], [colors.input, colors.ring]), colors.destructive],
    ),
  }));
  return (
    <GroupContext.Provider value={value}>
      <Animated.View role="group" style={[s.group.root, border, disabled && s.group.disabled, style]} {...props} />
    </GroupContext.Provider>
  );
}
