import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOVE, timing } from '@/registry/marcn/lib/motion';
import { renderElement } from '@/registry/marcn/lib/render';
import { useStyles } from '@/registry/marcn/lib/theme';
import { useControllableState } from '@/registry/marcn/lib/use-controllable-state';
import { ControlTextContext, Text, TextStyleContext } from '@/registry/marcn/ui/text';
import { createStyles } from '@/registry/marcn/ui/toggle/styles';
import type { ToggleProps } from '@/registry/marcn/ui/toggle/types';

export * from '@/registry/marcn/ui/toggle/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// A transparent rest color blended in RGB would pass through black, so fade the target's own color instead.
const faded = (color: string) => (/^#[0-9a-f]{6}$/i.test(color) ? `${color}00` : color);

export function Toggle({
  pressed: pressedProp,
  defaultPressed = false,
  onPressedChange,
  variant = 'default',
  size = 'default',
  style,
  disabled,
  render,
  children,
  onPress,
  onPressIn,
  onPressOut,
  ...props
}: ToggleProps) {
  const s = useStyles(createStyles);
  const [on, setOn] = useControllableState({ value: pressedProp, defaultValue: defaultPressed, onChange: onPressedChange });
  const [touch, setTouch] = useState(false);
  const onValue = useSharedValue(on ? 1 : 0);
  const touchValue = useSharedValue(0);
  const content = typeof children === 'string' || typeof children === 'number' ? <Text>{children}</Text> : children;
  const rest: ViewStyle = StyleSheet.flatten(s.variant[variant]);
  const restColor = String(rest.backgroundColor ?? 'transparent');
  const touchColor = String(s.base.touch.backgroundColor);
  // Computed outside the worklet: plain helpers can't be called on the UI runtime.
  const fromColor = restColor === 'transparent' ? faded(touchColor) : restColor;
  const onColor = String(s.base.on.backgroundColor);

  useEffect(() => {
    if (!render) onValue.value = withTiming(on ? 1 : 0, timing(MOVE));
  }, [on, onValue, render]);

  const eased = useAnimatedStyle(() => {
    const off = interpolateColor(touchValue.value, [0, 1], [fromColor, touchColor]);
    return { backgroundColor: interpolateColor(onValue.value, [0, 1], [off, onColor]) };
  });
  const layers = (isTouch: boolean) => [
    s.base.root,
    s.variant[variant],
    s.size[size],
    isTouch && !on && s.base.touch,
    on && s.base.on,
    disabled && s.base.disabled,
    style,
  ];
  const handlePress: PressableProps['onPress'] = (e) => {
    onPress?.(e);
    setOn(!on);
  };

  if (!render) {
    return (
      <TextStyleContext.Provider value={on ? s.text.on : s.text.off}>
        <ControlTextContext.Provider value>
          <AnimatedPressable
            accessibilityRole="button"
            accessibilityState={{ selected: on, disabled: !!disabled }}
            disabled={disabled}
            style={[s.base.root, s.variant[variant], s.size[size], eased, disabled && s.base.disabled, style]}
            {...props}
            onPress={handlePress}
            onPressIn={(e) => {
              touchValue.value = withTiming(1, timing(MOVE));
              onPressIn?.(e);
            }}
            onPressOut={(e) => {
              touchValue.value = withTiming(0, timing(MOVE));
              onPressOut?.(e);
            }}
          >
            {content}
          </AnimatedPressable>
        </ControlTextContext.Provider>
      </TextStyleContext.Provider>
    );
  }

  // A rendered element may not accept an animated style, so touch state is tracked here.
  return (
    <TextStyleContext.Provider value={on ? s.text.on : s.text.off}>
      <ControlTextContext.Provider value>
        {renderElement(
          Pressable,
          render,
          {
            accessibilityRole: 'button',
            accessibilityState: { selected: on, disabled: !!disabled },
            disabled,
            style: layers(touch),
            ...props,
            onPress: handlePress,
            onPressIn: (e) => {
              setTouch(true);
              onPressIn?.(e);
            },
            onPressOut: (e) => {
              setTouch(false);
              onPressOut?.(e);
            },
            children: content,
          } as PressableProps,
          { on, pressed: touch, disabled: !!disabled },
          ['onPressIn', 'onPressOut'],
        )}
      </ControlTextContext.Provider>
    </TextStyleContext.Provider>
  );
}
