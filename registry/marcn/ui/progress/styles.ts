import { StyleSheet } from 'react-native';
import type { Theme } from '@/registry/marcn/lib/theme';

export const createStyles = (t: Theme) =>
  StyleSheet.create({
    root: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.spacing[3] },
    track: {
      width: '100%',
      height: 8,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      borderRadius: t.radius.full,
      backgroundColor: t.colors.muted,
    },
    indicator: { height: '100%', backgroundColor: t.colors.primary },
    label: { fontSize: t.fontSize.sm, fontWeight: t.fontWeight.medium },
    value: { marginLeft: 'auto', fontSize: t.fontSize.sm, color: t.colors.mutedForeground, fontVariant: ['tabular-nums'] },
  });
