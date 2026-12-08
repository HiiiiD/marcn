import { act, render, screen } from '@testing-library/react-native';
import { AppState, Dimensions, PixelRatio, Text as RNText } from 'react-native';
import { FontScaleProvider, useFontScaleKey } from '@/registry/marcn/ui/font-scale';
import { Text, TextStyleContext } from '@/registry/marcn/ui/text';

let scale = 1;
beforeEach(() => {
  scale = 1;
  jest.spyOn(PixelRatio, 'getFontScale').mockImplementation(() => scale);
});
afterEach(() => jest.restoreAllMocks());

function capture() {
  const listeners: Record<string, () => void> = {};
  jest.spyOn(Dimensions, 'addEventListener').mockImplementation(((_: string, h: () => void) => {
    listeners.dimensions = h;
    return { remove: jest.fn() };
  }) as never);
  jest.spyOn(AppState, 'addEventListener').mockImplementation(((_: string, h: (s: string) => void) => {
    listeners.appState = () => h('active');
    return { remove: jest.fn() };
  }) as never);
  return listeners;
}

test('no provider: no key', () => {
  let key: unknown = 'x';
  function Probe() {
    key = useFontScaleKey();
    return null;
  }
  render(<Probe />);
  expect(key).toBeUndefined();
});

test('remounts Text when the font scale changes, not otherwise', () => {
  const listeners = capture();
  let mounts = 0;
  function Tracker() {
    const { useEffect } = require('react');
    useEffect(() => { mounts++; }, []);
    return null;
  }
  render(
    <FontScaleProvider>
      <Text render={<RNText testID="h" />}>hi</Text>
      <Tracker />
    </FontScaleProvider>,
  );
  const first = screen.getByTestId('h');
  act(() => listeners.dimensions());
  expect(screen.getByTestId('h')).toBe(first);

  scale = 1.3;
  act(() => listeners.dimensions());
  expect(screen.getByTestId('h')).not.toBe(first);
  expect(mounts).toBe(1);

  const second = screen.getByTestId('h');
  act(() => listeners.appState());
  expect(screen.getByTestId('h')).toBe(second);
});

test('re-reads the scale when the app becomes active', () => {
  const listeners = capture();
  render(<FontScaleProvider><Text render={<RNText testID="h" />}>hi</Text></FontScaleProvider>);
  const first = screen.getByTestId('h');
  scale = 1.15;
  act(() => listeners.appState());
  expect(screen.getByTestId('h')).not.toBe(first);
});

test('keeps TextStyleContext inheritance and children after a remount', () => {
  const listeners = capture();
  render(
    <FontScaleProvider>
      <TextStyleContext.Provider value={{ color: 'red' }}>
        <Text variant="h1">hi</Text>
      </TextStyleContext.Provider>
    </FontScaleProvider>,
  );
  scale = 1.5;
  act(() => listeners.dimensions());
  expect(screen.getByText('hi')).toHaveStyle({ color: 'red', fontSize: 36 });
});
