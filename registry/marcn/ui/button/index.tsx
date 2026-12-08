import { useState } from 'react';
import { Pressable, StyleSheet, type PressableProps, type ViewStyle } from 'react-native';
import { renderElement } from '@/registry/marcn/lib/render';
import { useStyles } from '@/registry/marcn/lib/theme';
import { useEasedStyle } from '@/registry/marcn/lib/use-eased-style';
import { Text, TextStyleContext } from '@/registry/marcn/ui/text';
import { createStyles } from '@/registry/marcn/ui/button/styles';
import type { ButtonProps } from '@/registry/marcn/ui/button/types';

export * from '@/registry/marcn/ui/button/types';

export function Button({ variant = 'default', size = 'default', style, disabled, render, children, onPressIn, onPressOut, ...props }: ButtonProps) {
  const s = useStyles(createStyles);
  const [pressed, setPressed] = useState(false);
  const role = variant === 'link' ? 'link' : 'button';
  const content = typeof children === 'string' || typeof children === 'number' ? <Text>{children}</Text> : children;
  const rest: ViewStyle = StyleSheet.flatten(s.variant[variant]);
  const down: ViewStyle = StyleSheet.flatten(s.pressed[variant]);
  const rested = rest.backgroundColor ?? 'transparent';
  const eased = useEasedStyle({
    opacity: pressed ? Number(down.opacity ?? 1) : 1,
    backgroundColor: String(pressed ? (down.backgroundColor ?? rested) : rested),
  });
  const layers = [
    s.base.root,
    s.variant[variant],
    s.size[size],
    eased,
    disabled && s.base.disabled,
    style,
  ];

  if (!render) {
    return (
      <TextStyleContext.Provider value={s.text[variant]}>
        <Pressable
          accessibilityRole={role}
          accessibilityState={{ disabled: !!disabled }}
          disabled={disabled}
          style={layers}
          {...props}
          onPressIn={(e) => {
            setPressed(true);
            onPressIn?.(e);
          }}
          onPressOut={(e) => {
            setPressed(false);
            onPressOut?.(e);
          }}
        >
          {content}
        </Pressable>
      </TextStyleContext.Provider>
    );
  }

  // Pressed is tracked here on both paths: a rendered Link/View may not accept Pressable's function style.
  return (
    <TextStyleContext.Provider value={s.text[variant]}>
      {renderElement(
        Pressable,
        render,
        {
          accessibilityRole: role,
          accessibilityState: { disabled: !!disabled },
          disabled,
          style: layers,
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
    </TextStyleContext.Provider>
  );
}
