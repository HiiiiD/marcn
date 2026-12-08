import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { View, type TextInput } from 'react-native';
import { useStyles, useTheme } from '@/registry/marcn/lib/theme';
import { useEasedStyle } from '@/registry/marcn/lib/use-eased-style';
import { GroupContext } from '@/registry/marcn/ui/input-group/context';
import { createStyles } from '@/registry/marcn/ui/input-group/styles';
import type { InputGroupProps } from '@/registry/marcn/ui/input-group/types';

export function InputGroup({ disabled = false, style, ...props }: InputGroupProps) {
  const s = useStyles(createStyles);
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [invalid, setInvalid] = useState(false);
  const border = useEasedStyle({ borderColor: invalid ? colors.destructive : focused ? colors.ring : colors.input });
  const controlRef = useRef<ComponentRef<typeof TextInput>>(null);
  const value = useMemo(() => ({ disabled, controlRef, setFocused, setInvalid }), [disabled]);
  return (
    <GroupContext.Provider value={value}>
      <View
        role="group"
        style={[s.group.root, border, disabled && s.group.disabled, style]}
        {...props}
      />
    </GroupContext.Provider>
  );
}
