import { render, screen } from '@testing-library/react-native';
import { Text as RNText } from 'react-native';
import { setFontResolver, useFontStyle, type Theme } from '@/registry/marcn/lib/theme';
import { Text, TextStyleContext } from '@/registry/marcn/ui/text';
import { Input } from '@/registry/marcn/ui/input';
import { Textarea } from '@/registry/marcn/ui/textarea';

type Style = NonNullable<Theme['resolveFont']> extends (s: infer S) => unknown ? S : never;
const families: Record<string, string> = { '400': 'Inter-Regular', '600': 'Inter-SemiBold', '800': 'Inter-ExtraBold' };
const resolve = (style: Style) => {
  const { fontWeight, ...rest } = style;
  return { ...rest, fontFamily: families[String(fontWeight ?? '400')] };
};

afterEach(() => setFontResolver(undefined));

test('without a resolver the style is untouched', () => {
  render(<Text variant="h1">t</Text>);
  expect(screen.getByText('t')).toHaveStyle({ fontWeight: '800' });
  expect(screen.getByText('t').props.style.fontFamily).toBeUndefined();
});

test('without a resolver useFontStyle returns the same style reference', () => {
  const style = [{ fontWeight: '600' as const }];
  let out: unknown;
  function Probe() {
    out = useFontStyle(style);
    return null;
  }
  render(<Probe />);
  expect(out).toBe(style);
});

test('resolver swaps weight for family', () => {
  setFontResolver(resolve);
  render(<Text variant="h2">t</Text>);
  const style = screen.getByText('t').props.style;
  expect(style.fontFamily).toBe('Inter-SemiBold');
  expect(style.fontWeight).toBeUndefined();
});

test('default weight resolves to the regular family', () => {
  setFontResolver(resolve);
  render(<Text>t</Text>);
  expect(screen.getByText('t')).toHaveStyle({ fontFamily: 'Inter-Regular' });
});

test('resolver sees weight from TextStyleContext and style prop', () => {
  setFontResolver(resolve);
  render(
    <TextStyleContext.Provider value={{ fontWeight: '600' }}>
      <Text>ctx</Text>
      <Text style={{ fontWeight: '800' }}>own</Text>
    </TextStyleContext.Provider>,
  );
  expect(screen.getByText('ctx')).toHaveStyle({ fontFamily: 'Inter-SemiBold' });
  expect(screen.getByText('own')).toHaveStyle({ fontFamily: 'Inter-ExtraBold' });
});

test('resolver applies on the render prop path', () => {
  setFontResolver(resolve);
  render(<Text variant="h1" render={<RNText testID="host" />}>t</Text>);
  expect(screen.getByTestId('host')).toHaveStyle({ fontFamily: 'Inter-ExtraBold' });
});

test('resolver applies to Input and Textarea', () => {
  setFontResolver(resolve);
  render(
    <>
      <Input placeholder="i" style={{ fontWeight: '600' }} />
      <Textarea placeholder="a" />
    </>,
  );
  expect(screen.getByPlaceholderText('i')).toHaveStyle({ fontFamily: 'Inter-SemiBold' });
  expect(screen.getByPlaceholderText('a')).toHaveStyle({ fontFamily: 'Inter-Regular' });
});
