import type { ReactNode } from 'react';
import { useStyles } from '@/registry/marcn/lib/theme';
import { Text, type TextProps } from '@/registry/marcn/ui/text';
import { useProgress } from '@/registry/marcn/ui/progress/context';
import { createStyles } from '@/registry/marcn/ui/progress/styles';

export type ProgressValueProps = Omit<TextProps, 'children'> & {
  /** Custom content, or a function of the formatted text (e.g. `42%`) and the raw value. */
  children?: ReactNode | ((formatted: string, value: number | null) => ReactNode);
};

export function ProgressValue({ style, children, ...props }: ProgressValueProps) {
  const s = useStyles(createStyles);
  const { value } = useProgress();
  const formatted = value === null ? '' : `${Math.round(value)}%`;
  return (
    <Text style={[s.value, style]} {...props}>
      {typeof children === 'function' ? children(formatted, value) : (children ?? formatted)}
    </Text>
  );
}
