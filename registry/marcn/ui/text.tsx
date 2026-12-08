import { createContext, Fragment, useContext, type Ref } from 'react';
import { Platform, StyleSheet, Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';
import { useFontScaleKey } from '@/registry/marcn/ui/font-scale';
import { renderElement, type RenderProp } from '@/registry/marcn/lib/render';
import { CONTROL_MAX_FONT_SCALE, useFontStyle, useStyles, type Theme } from '@/registry/marcn/lib/theme';

export type TextVariant = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'lead' | 'large' | 'small' | 'muted' | 'blockquote' | 'code';
export type TextProps = RNTextProps & { variant?: TextVariant; render?: RenderProp<RNTextProps>; ref?: Ref<RNText> };

export const TextStyleContext = createContext<TextStyle | undefined>(undefined);

/**
 * Set by fixed-height controls (Button, Toggle, Select trigger...). A `Text` inside defaults to
 * `maxFontSizeMultiplier={CONTROL_MAX_FONT_SCALE}`, `numberOfLines={1}` and a tail ellipsis; props on the `Text` win.
 */
export const ControlTextContext = createContext(false);

const createStyles = (t: Theme) =>
  StyleSheet.create({
    base: { color: t.colors.foreground, fontSize: t.fontSize.base },
    h1: { fontSize: t.fontSize['4xl'], fontWeight: t.fontWeight.extrabold, lineHeight: 40 },
    h2: { fontSize: t.fontSize['3xl'], fontWeight: t.fontWeight.semibold, lineHeight: 36 },
    h3: { fontSize: t.fontSize['2xl'], fontWeight: t.fontWeight.semibold, lineHeight: 32 },
    h4: { fontSize: t.fontSize.xl, fontWeight: t.fontWeight.semibold, lineHeight: 28 },
    p: { lineHeight: 28 },
    lead: { fontSize: t.fontSize.xl, color: t.colors.mutedForeground, lineHeight: 28 },
    large: { fontSize: t.fontSize.lg, fontWeight: t.fontWeight.semibold },
    small: { fontSize: t.fontSize.sm, fontWeight: t.fontWeight.medium, lineHeight: 14 },
    muted: { fontSize: t.fontSize.sm, color: t.colors.mutedForeground },
    blockquote: { fontStyle: 'italic', lineHeight: 28, borderLeftWidth: 2, borderLeftColor: t.colors.border, paddingLeft: t.spacing[6] },
    code: {
      fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
      fontSize: t.fontSize.sm,
      fontWeight: t.fontWeight.semibold,
      backgroundColor: t.colors.muted,
      borderRadius: t.radius.xs,
      paddingHorizontal: 5,
    },
  });

export function Text({ variant, style, render, ...props }: TextProps) {
  const s = useStyles(createStyles);
  const inherited = useContext(TextStyleContext);
  const capped = useContext(ControlTextContext);
  const fontScaleKey = useFontScaleKey();
  const resolved = useFontStyle([s.base, inherited, variant && s[variant], style]);
  const element = renderElement(RNText, render, {
    style: resolved,
    ...(capped && { maxFontSizeMultiplier: CONTROL_MAX_FONT_SCALE, numberOfLines: 1, ellipsizeMode: 'tail' }),
    ...props,
  } as RNTextProps);
  return fontScaleKey === undefined ? element : <Fragment key={fontScaleKey}>{element}</Fragment>;
}
