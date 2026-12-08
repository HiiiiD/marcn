import { Children, isValidElement, useMemo, useState, type ComponentRef, type Ref } from 'react';
import { View, type ViewProps } from 'react-native';
import { renderElement, type RenderProp } from '@/registry/marcn/lib/render';
import { useStyles } from '@/registry/marcn/lib/theme';
import { ProgressContext } from '@/registry/marcn/ui/progress/context';
import { ProgressIndicator } from '@/registry/marcn/ui/progress/indicator';
import { createStyles } from '@/registry/marcn/ui/progress/styles';
import { ProgressTrack } from '@/registry/marcn/ui/progress/track';

export * from '@/registry/marcn/ui/progress/track';
export * from '@/registry/marcn/ui/progress/indicator';
export * from '@/registry/marcn/ui/progress/label';
export * from '@/registry/marcn/ui/progress/value';

export type ProgressProps = ViewProps & {
  /** Current value between `min` and `max`; `null` is indeterminate (empty track). */
  value?: number | null;
  /** Lower bound of the range. */
  min?: number;
  /** Upper bound of the range. */
  max?: number;
  render?: RenderProp<ViewProps>;
  ref?: Ref<ComponentRef<typeof View>>;
};

export function Progress({ value, min = 0, max = 100, render, style, children, accessibilityLabel, ...props }: ProgressProps) {
  const s = useStyles(createStyles);
  const [label, setLabel] = useState<string>();
  const indeterminate = value === null;
  const now = indeterminate ? null : Number.isFinite(value) ? Math.min(max, Math.max(min, value as number)) : min;
  const ctx = useMemo(() => ({ value: now, min, max, setLabel }), [now, min, max]);
  // RN has no descendant selectors to restyle the built-in bar, so a ProgressTrack child replaces it.
  const customTrack = Children.toArray(children).some((child) => isValidElement(child) && child.type === ProgressTrack);
  return (
    <ProgressContext.Provider value={ctx}>
      {renderElement(View, render, {
        accessible: true,
        accessibilityRole: 'progressbar',
        accessibilityLabel: accessibilityLabel ?? label,
        accessibilityValue: indeterminate ? { min, max } : { min, max, now: now as number },
        style: [s.root, style],
        ...props,
        children: (
          <>
            {children}
            {!customTrack && (
              <ProgressTrack>
                <ProgressIndicator />
              </ProgressTrack>
            )}
          </>
        ),
      } as ViewProps)}
    </ProgressContext.Provider>
  );
}
