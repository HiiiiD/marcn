import { useEffect } from 'react';
import { useStyles } from '@/registry/marcn/lib/theme';
import { Text, type TextProps } from '@/registry/marcn/ui/text';
import { useProgress } from '@/registry/marcn/ui/progress/context';
import { createStyles } from '@/registry/marcn/ui/progress/styles';

export type ProgressLabelProps = TextProps;

export function ProgressLabel({ style, children, ...props }: ProgressLabelProps) {
  const s = useStyles(createStyles);
  const { setLabel } = useProgress();
  const text = typeof children === 'string' ? children : undefined;
  // Screen readers get the label on the progressbar itself; the root is a single accessible element.
  useEffect(() => {
    setLabel(text);
    return () => setLabel(undefined);
  }, [text, setLabel]);
  return (
    <Text style={[s.label, style]} {...props}>
      {children}
    </Text>
  );
}
