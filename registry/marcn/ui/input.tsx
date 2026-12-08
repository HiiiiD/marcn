import { useState, type Ref, type ComponentRef } from 'react';
import { StyleSheet, TextInput, type TextInputProps } from 'react-native';
import { useStyles, useTheme, type Theme } from '@/registry/marcn/lib/theme';
import { useEasedStyle } from '@/registry/marcn/lib/use-eased-style';

export type InputProps = TextInputProps & {
  disabled?: boolean;
  'aria-invalid'?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
};

const createStyles = (t: Theme) =>
  StyleSheet.create({
    input: {
      height: 36,
      borderWidth: 1,
      borderColor: t.colors.input,
      borderRadius: t.radius.md,
      paddingHorizontal: t.spacing[3],
      paddingVertical: 0,
      fontSize: t.fontSize.base,
      color: t.colors.foreground,
    },
    disabled: { opacity: 0.5 },
  });

export function Input({ style, disabled, onFocus, onBlur, editable, 'aria-invalid': ariaInvalid, ...props }: InputProps) {
  const s = useStyles(createStyles);
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const invalid = ariaInvalid === true;
  const border = useEasedStyle({ borderColor: invalid ? colors.destructive : focused ? colors.ring : colors.input });
  return (
    <TextInput
      placeholderTextColor={colors.mutedForeground}
      editable={disabled ? false : editable}
      accessibilityState={{ disabled: !!disabled }}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      style={[s.input, border, disabled && s.disabled, style]}
      {...props}
    />
  );
}
