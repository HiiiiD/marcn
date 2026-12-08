import { useCallback, useState, type Ref, type ComponentRef } from 'react';
import { View, type ViewProps } from 'react-native';
import { renderElement, type RenderProp } from '@/registry/marcn/lib/render';
import { useStyles } from '@/registry/marcn/lib/theme';
import { TabsListContext, useTabs, type TabRect } from '@/registry/marcn/ui/tabs/context';
import { TabsIndicator } from '@/registry/marcn/ui/tabs/indicator';
import { createStyles } from '@/registry/marcn/ui/tabs/styles';

export type TabsListProps = ViewProps & { render?: RenderProp<ViewProps>; ref?: Ref<ComponentRef<typeof View>> };

export function TabsList({ render, style, children, ...props }: TabsListProps) {
  const s = useStyles(createStyles);
  const { orientation, value } = useTabs();
  const [rects, setRects] = useState<Record<string, TabRect>>({});
  const report = useCallback((tab: string, r: TabRect) => {
    setRects((prev) => {
      const old = prev[tab];
      return old && old.x === r.x && old.y === r.y && old.width === r.width && old.height === r.height ? prev : { ...prev, [tab]: r };
    });
  }, []);
  return (
    <TabsListContext.Provider value={report}>
      {renderElement(View, render, {
        accessibilityRole: 'tablist',
        style: [s.layout.list, orientation === 'vertical' && s.layout.listVertical, style],
        ...props,
        children: (
          <>
            <TabsIndicator rect={rects[value]} />
            {children}
          </>
        ),
      } as ViewProps)}
    </TabsListContext.Provider>
  );
}
