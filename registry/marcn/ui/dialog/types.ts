import type { Ref, ComponentRef } from 'react';
import type { View, ViewProps } from 'react-native';
import type { OverlayProps } from '@/registry/marcn/ui/overlay';
import type { RenderProp } from '@/registry/marcn/lib/render';

export type SurfaceProps = ViewProps & {
  /** @default true */
  showCloseButton?: boolean;
  render?: RenderProp<ViewProps>;
  ref?: Ref<ComponentRef<typeof View>>;
};

export type DialogContentProps = SurfaceProps & {
  dismissable?: boolean;
  initialFocusRef?: OverlayProps['initialFocusRef'];
};
