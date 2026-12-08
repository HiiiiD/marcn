import type { ComponentRef, Ref } from 'react';
import { View, type ViewProps } from 'react-native';
import { renderElement, type RenderProp } from '@/registry/marcn/lib/render';
import { useStyles } from '@/registry/marcn/lib/theme';
import { createStyles } from '@/registry/marcn/ui/progress/styles';

export type ProgressTrackProps = ViewProps & { render?: RenderProp<ViewProps>; ref?: Ref<ComponentRef<typeof View>> };

export function ProgressTrack({ render, style, ...props }: ProgressTrackProps) {
  const s = useStyles(createStyles);
  return renderElement(View, render, { style: [s.track, style], ...props } as ViewProps);
}
