import { useState } from 'react';
import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import Animated, { interpolate, interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOVE, timing } from '@/registry/marcn/lib/motion';
import { renderElement } from '@/registry/marcn/lib/render';
import { useStyles } from '@/registry/marcn/lib/theme';
import { ControlTextContext, Text, TextStyleContext } from '@/registry/marcn/ui/text';
import { createStyles } from '@/registry/marcn/ui/button/styles';
import type { ButtonProps } from '@/registry/marcn/ui/button/types';

export * from '@/registry/marcn/ui/button/types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// A transparent rest color blended in RGB would pass through black, so fade the target's own color instead.
const faded = (color: string) => (/^#[0-9a-f]{6}$/i.test(color) ? `${color}00` : color);

export function Button({ variant = 'default', size = 'default', style, disabled, render, children, onPressIn, onPressOut, ...props }: ButtonProps) {
  const s = useStyles(createStyles);
  const [pressed, setPressed] = useState(false);
  const down = useSharedValue(0);
  // Link and inline buttons sit in running text, so they keep scaling with it.
  const capped = variant !== 'link' && size !== 'inline';
  const role = variant === 'link' ? 'link' : 'button';
  const content = typeof children === 'string' || typeof children === 'number' ? <Text>{children}</Text> : children;
  const rest: ViewStyle = StyleSheet.flatten(s.variant[variant]);
  const pressedStyle: ViewStyle = StyleSheet.flatten(s.pressed[variant]);
  const restColor = String(rest.backgroundColor ?? 'transparent');
  const pressedColor = String(pressedStyle.backgroundColor ?? restColor);
  // Computed outside the worklet: plain helpers can't be called on the UI runtime.
  const fromColor = restColor === 'transparent' ? faded(pressedColor) : restColor;
  const pressedOpacity = Number(pressedStyle.opacity ?? 1);
  const eased = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(down.value, [0, 1], [fromColor, pressedColor]),
    opacity: interpolate(down.value, [0, 1], [1, pressedOpacity]),
  }));
  const layers = (isPressed: boolean) => [
    s.base.root,
    s.variant[variant],
    s.size[size],
    isPressed && s.pressed[variant],
    disabled && s.base.disabled,
    style,
  ];

  if (!render) {
    const ease = (to: number) => {
      down.value = withTiming(to, timing(MOVE));
    };
    return (
      <TextStyleContext.Provider value={s.text[variant]}>
        <ControlTextContext.Provider value={capped}>
          <AnimatedPressable
            accessibilityRole={role}
            accessibilityState={{ disabled: !!disabled }}
            disabled={disabled}
            style={[s.base.root, s.variant[variant], s.size[size], eased, disabled && s.base.disabled, style]}
            {...props}
            onPressIn={(e) => {
              ease(1);
              onPressIn?.(e);
            }}
            onPressOut={(e) => {
              ease(0);
              onPressOut?.(e);
            }}
          >
            {content}
          </AnimatedPressable>
        </ControlTextContext.Provider>
      </TextStyleContext.Provider>
    );
  }

  // A rendered Link/Animated.View may not accept Pressable's function style, so pressed is tracked here.
  return (
    <TextStyleContext.Provider value={s.text[variant]}>
      <ControlTextContext.Provider value={capped}>
        {renderElement(
          Pressable,
          render,
          {
            accessibilityRole: role,
            accessibilityState: { disabled: !!disabled },
            disabled,
            style: layers(pressed),
            ...props,
            onPressIn: (e) => {
              setPressed(true);
              onPressIn?.(e);
            },
            onPressOut: (e) => {
              setPressed(false);
              onPressOut?.(e);
            },
            children: content,
          } as PressableProps,
          { pressed, disabled: !!disabled },
          ['onPressIn', 'onPressOut'],
        )}
      </ControlTextContext.Provider>
    </TextStyleContext.Provider>
  );
}
