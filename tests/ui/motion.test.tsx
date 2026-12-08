import { Pressable, StyleSheet, Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ReduceMotion } from 'react-native-reanimated';
import { lightColors } from '@/registry/marcn/lib/theme';
import { MOVE } from '@/registry/marcn/lib/motion';
import { Button } from '@/registry/marcn/ui/button';
import { Dialog, DialogContent } from '@/registry/marcn/ui/dialog';
import { Input } from '@/registry/marcn/ui/input';
import { PortalHost } from '@/registry/marcn/ui/portal';
import { Sheet, SheetContent } from '@/registry/marcn/ui/sheet';
import { Skeleton } from '@/registry/marcn/ui/skeleton';
import { Spinner } from '@/registry/marcn/ui/spinner';
import { Switch } from '@/registry/marcn/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/registry/marcn/ui/tabs';
import { Toggle } from '@/registry/marcn/ui/toggle';
import { setReducedMotion } from '../motion';

const reanimated = require('react-native-reanimated');

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const advance = (ms: number) => act(() => { jest.advanceTimersByTime(ms); });
const bg = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).backgroundColor as string;

describe('press feedback', () => {
  test('Button settles on the pressed style and back, and first renders settled', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    render(<Button variant="outline" testID="b">Go</Button>);
    expect(bg('b')).toBe(lightColors.background);
    fireEvent(screen.getByTestId('b'), 'pressIn');
    expect(spy).toHaveBeenLastCalledWith(1, expect.objectContaining({ duration: MOVE.duration, reduceMotion: ReduceMotion.System }));
    expect(bg('b')).toBe(lightColors.accent);
    fireEvent(screen.getByTestId('b'), 'pressOut');
    expect(bg('b')).toBe(lightColors.background);
  });

  test('Button dims on press through opacity', () => {
    render(<Button testID="b">Go</Button>);
    fireEvent(screen.getByTestId('b'), 'pressIn');
    expect(StyleSheet.flatten(screen.getByTestId('b').props.style).opacity).toBe(0.9);
  });

  test('the render path stays on plain React state, with no easing', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    render(<Button variant="outline" testID="b" render={<Pressable />}>Go</Button>);
    fireEvent(screen.getByTestId('b'), 'pressIn');
    expect(bg('b')).toBe(lightColors.accent);
    fireEvent(screen.getByTestId('b'), 'pressOut');
    expect(bg('b')).toBe(lightColors.background);
    expect(spy).not.toHaveBeenCalled();
  });

  test('Toggle settles between states and does not animate on first render', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    render(<Toggle testID="t" defaultPressed>Bold</Toggle>);
    expect(bg('t')).toBe(lightColors.accent);
    fireEvent.press(screen.getByTestId('t'));
    expect(bg('t')).toBe(`${lightColors.muted}00`);
  });

  test('the Toggle render path stays instant', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    render(<Toggle testID="t" render={<Pressable />}>Bold</Toggle>);
    fireEvent(screen.getByTestId('t'), 'pressIn');
    expect(bg('t')).toBe(lightColors.muted);
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('Input border', () => {
  const border = () => StyleSheet.flatten(screen.getByTestId('i').props.style).borderColor as string;

  test('settles on the focus ring and back, timed with Reduce Motion support', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    render(<Input testID="i" />);
    expect(border()).toBe(lightColors.input);
    fireEvent(screen.getByTestId('i'), 'focus');
    expect(spy).toHaveBeenLastCalledWith(1, expect.objectContaining({ duration: MOVE.duration, reduceMotion: ReduceMotion.System }));
    expect(border()).toBe(lightColors.ring);
    fireEvent(screen.getByTestId('i'), 'blur');
    expect(border()).toBe(lightColors.input);
  });
});

describe('Tabs indicator', () => {
  const rects = { one: { x: 3, y: 3, width: 40, height: 28 }, two: { x: 43, y: 3, width: 60, height: 28 } };
  test('follows the selected tab, which no longer paints its own background', () => {
    render(
      <Tabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one" testID="one">One</TabsTrigger>
          <TabsTrigger value="two" testID="two">Two</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    fireEvent(screen.getByTestId('one'), 'layout', { nativeEvent: { layout: rects.one } });
    fireEvent(screen.getByTestId('two'), 'layout', { nativeEvent: { layout: rects.two } });
    const indicator = () => StyleSheet.flatten(screen.getByTestId('tabs-indicator').props.style);
    expect(indicator()).toMatchObject({ width: 40, height: 28, backgroundColor: lightColors.background });
    expect(StyleSheet.flatten(screen.getByTestId('one').props.style).backgroundColor).toBeUndefined();
    fireEvent.press(screen.getByTestId('two'));
    expect(indicator()).toMatchObject({ width: 60, transform: [{ translateX: 43 }, { translateY: 3 }] });
  });

  test('a trigger outside a list keeps its own selected background', () => {
    render(<Tabs defaultValue="one"><TabsTrigger value="one" testID="one">One</TabsTrigger></Tabs>);
    expect(StyleSheet.flatten(screen.getByTestId('one').props.style).backgroundColor).toBe(lightColors.background);
  });
});

describe('Reduce Motion', () => {
  test('Switch timing follows the system setting', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    const view = render(<Switch checked={false} />);
    view.rerender(<Switch checked />);
    expect(spy).toHaveBeenLastCalledWith(1, expect.objectContaining({ duration: MOVE.duration, reduceMotion: ReduceMotion.System }));
  });

  test('Spinner and Skeleton loop normally and stand still when reduced', () => {
    const repeat = jest.spyOn(reanimated, 'withRepeat');
    const view = render(<><Spinner /><Skeleton /></>);
    expect(repeat).toHaveBeenCalledTimes(2);
    view.unmount();
    repeat.mockClear();
    setReducedMotion(true);
    render(<><Spinner /><Skeleton /></>);
    expect(repeat).not.toHaveBeenCalled();
  });

  test('a closing Dialog stays for the 100ms exit, and leaves at once when reduced', () => {
    jest.useFakeTimers();
    const Controlled = ({ on }: { on: boolean }) => (
      <PortalHost><Dialog open={on}><DialogContent><Text>Body</Text></DialogContent></Dialog></PortalHost>
    );
    const view = render(<Controlled on />);
    view.rerender(<Controlled on={false} />);
    advance(99);
    expect(screen.queryByText('Body')).toBeOnTheScreen();
    advance(1);
    expect(screen.queryByText('Body')).toBeNull();

    setReducedMotion(true);
    view.rerender(<Controlled on />);
    view.rerender(<Controlled on={false} />);
    advance(0);
    expect(screen.queryByText('Body')).toBeNull();
  });

  test('a closing Sheet takes the 200ms slide', () => {
    jest.useFakeTimers();
    const Controlled = ({ on }: { on: boolean }) => (
      <PortalHost><Sheet open={on}><SheetContent><Text>Body</Text></SheetContent></Sheet></PortalHost>
    );
    const view = render(<Controlled on />);
    view.rerender(<Controlled on={false} />);
    advance(199);
    expect(screen.queryByText('Body')).toBeOnTheScreen();
    advance(1);
    expect(screen.queryByText('Body')).toBeNull();
  });
});
