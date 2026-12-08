import { useEffect, type Ref, type ComponentRef } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { MOVE, timing } from '@/registry/marcn/lib/motion';
import { CONTROL_MAX_FONT_SCALE, useFontStyle, useStyles, useTheme, type Theme } from '@/registry/marcn/lib/theme';

export type InputProps = TextInputProps & {
  disabled?: boolean;
  'aria-invalid'?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const createStyles = (t: Theme) =>
  StyleSheet.create({
    input: {
      height: t.controlHeight.md,
      borderWidth: 1,
      borderRadius: t.radius.md,
      paddingHorizontal: t.spacing[3],
      paddingVertical: 0,
      fontSize: t.fontSize.base,
      color: t.colors.foreground,
    },
    disabled: { opacity: 0.5 },
  });

export function Input({ style, disabled, onFocus, onBlur, editable, multiline, 'aria-invalid': ariaInvalid, ...props }: InputProps) {
  const s = useStyles(createStyles);
  const { colors } = useTheme();
  const invalid = ariaInvalid === true;
  const focus = useSharedValue(0);
  const error = useSharedValue(invalid ? 1 : 0);
  useEffect(() => {
    error.value = withTiming(invalid ? 1 : 0, timing(MOVE));
  }, [invalid, error]);
  const border = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      error.value,
      [0, 1],
      [interpolateColor(focus.value, [0, 1], [colors.input, colors.ring]), colors.destructive],
    ),
  }));
  const resolved = useFontStyle([s.input, disabled && s.disabled, style]);
  return (
    <AnimatedTextInput
      placeholderTextColor={colors.mutedForeground}
      multiline={multiline}
      maxFontSizeMultiplier={multiline ? undefined : CONTROL_MAX_FONT_SCALE}
      editable={disabled ? false : editable}
      accessibilityState={{ disabled: !!disabled }}
      onFocus={(e) => {
        focus.value = withTiming(1, timing(MOVE));
        onFocus?.(e);
      }}
      onBlur={(e) => {
        focus.value = withTiming(0, timing(MOVE));
        onBlur?.(e);
      }}
      style={[border, resolved]}
      {...props}
    />
  );
}
