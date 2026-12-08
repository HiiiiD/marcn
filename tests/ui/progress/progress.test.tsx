import { createRef, type ComponentRef } from 'react';
import { Text as RNText, View } from 'react-native';
import { render, screen } from '@testing-library/react-native';
import * as reanimated from 'react-native-reanimated';
import { Progress, ProgressIndicator, ProgressLabel, ProgressTrack, ProgressValue } from '@/registry/marcn/ui/progress';
import { lightColors } from '@/registry/marcn/lib/theme';

test('reports progressbar role and value', () => {
  render(<Progress value={40} />);
  expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ min: 0, max: 100, now: 40 });
});

test('the default bar renders a track and an indicator', () => {
  render(<Progress value={40} />);
  expect(screen.getByTestId('progress-indicator')).toHaveStyle({ width: '40%', backgroundColor: lightColors.primary, height: '100%' });
  expect(screen.UNSAFE_getByType(ProgressTrack)).toBeTruthy();
});

test.each([[-20, 0], [150, 100], [NaN, 0], [undefined, 0]])('value %s clamps to %s%%', (input, expected) => {
  render(<Progress value={input as number | undefined} />);
  expect(screen.getByTestId('progress-indicator')).toHaveStyle({ width: `${expected}%` });
  expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ now: expected });
});

test('min and max rescale the fill', () => {
  render(<Progress value={30} min={20} max={60} />);
  expect(screen.getByTestId('progress-indicator')).toHaveStyle({ width: '25%' });
  expect(screen.getByRole('progressbar')).toHaveAccessibilityValue({ min: 20, max: 60, now: 30 });
});

test('null is indeterminate: no now and an empty fill', () => {
  render(<Progress value={null} />);
  const bar = screen.getByRole('progressbar');
  expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100 });
  expect(screen.getByTestId('progress-indicator')).toHaveStyle({ width: '0%' });
});

test('style goes to the root, and a ProgressTrack child replaces the built-in bar', () => {
  render(
    <Progress value={10} style={{ marginTop: 7 }}>
      <ProgressTrack style={{ height: 2 }} testID="track">
        <ProgressIndicator style={{ backgroundColor: 'green' }} />
      </ProgressTrack>
    </Progress>,
  );
  expect(screen.getByRole('progressbar')).toHaveStyle({ marginTop: 7 });
  expect(screen.getByTestId('track')).toHaveStyle({ height: 2 });
  expect(screen.getAllByTestId('progress-indicator')).toHaveLength(1);
  expect(screen.getByTestId('progress-indicator')).toHaveStyle({ backgroundColor: 'green' });
});

test('children render before the track', () => {
  render(
    <Progress value={10}>
      <ProgressLabel>Uploading</ProgressLabel>
    </Progress>,
  );
  const kids = screen.getByRole('progressbar').children as any[];
  expect(kids).toHaveLength(2);
  expect(screen.getByText('Uploading')).toBeOnTheScreen();
});

test('ProgressValue shows the percentage, and a function child gets it', () => {
  render(
    <Progress value={42.4}>
      <ProgressValue />
      <ProgressValue>{(text, value) => `${text} / ${value}`}</ProgressValue>
    </Progress>,
  );
  expect(screen.getByText('42%')).toBeOnTheScreen();
  expect(screen.getByText('42% / 42.4')).toBeOnTheScreen();
});

test('ProgressValue is empty while indeterminate', () => {
  render(
    <Progress value={null}>
      <ProgressValue testID="v" />
    </Progress>,
  );
  expect(screen.getByTestId('v')).toHaveTextContent('');
});

test('the label becomes the accessibility label of the progressbar', () => {
  render(
    <Progress value={40}>
      <ProgressLabel>Uploading</ProgressLabel>
    </Progress>,
  );
  expect(screen.getByRole('progressbar', { name: 'Uploading' })).toBeTruthy();
});

test('an explicit accessibilityLabel wins over the label part', () => {
  render(
    <Progress value={40} accessibilityLabel="Export">
      <ProgressLabel>Uploading</ProgressLabel>
    </Progress>,
  );
  expect(screen.getByRole('progressbar', { name: 'Export' })).toBeTruthy();
});

test('parts throw outside Progress', () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  expect(() => render(<ProgressValue />)).toThrow('inside <Progress>');
  jest.restoreAllMocks();
});

describe('render', () => {
  test('element form on the root', () => {
    render(<Progress value={5} render={<View testID="custom" />} />);
    expect(screen.getByTestId('custom')).toHaveProp('accessibilityRole', 'progressbar');
  });

  test('function form on the root receives props', () => {
    const fn = jest.fn((props: any) => <View {...props} testID="fn" />);
    render(<Progress value={5} render={fn} />);
    expect(fn.mock.calls[0][0].accessibilityValue).toEqual({ min: 0, max: 100, now: 5 });
    expect(screen.getByTestId('fn')).toBeTruthy();
  });

  test('ref reaches the root host', () => {
    const ref = createRef<ComponentRef<typeof View>>();
    render(<Progress value={5} ref={ref} />);
    expect(ref.current).toBeTruthy();
  });

  test('element form on the track and indicator', () => {
    render(
      <Progress value={5}>
        <ProgressTrack render={<View testID="t" />} />
        <ProgressIndicator render={<View testID="i" />} />
      </Progress>,
    );
    expect(screen.getByTestId('t')).toBeTruthy();
    expect(screen.getByTestId('i')).toHaveStyle({ backgroundColor: lightColors.primary });
  });

  test('a rendered indicator gets a static width instead of an animated style', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    const { rerender } = render(
      <Progress value={30}>
        <ProgressTrack>
          <ProgressIndicator render={<View testID="i" />} />
        </ProgressTrack>
      </Progress>,
    );
    expect(screen.getByTestId('i')).toHaveStyle({ width: '30%' });
    rerender(
      <Progress value={70}>
        <ProgressTrack>
          <ProgressIndicator render={<View testID="i" />} />
        </ProgressTrack>
      </Progress>,
    );
    expect(screen.getByTestId('i')).toHaveStyle({ width: '70%' });
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  test('element form on the label and value', () => {
    render(
      <Progress value={5}>
        <ProgressLabel render={<RNText testID="l" />}>Label</ProgressLabel>
        <ProgressValue render={<RNText testID="v" />} />
      </Progress>,
    );
    expect(screen.getByTestId('l')).toHaveTextContent('Label');
    expect(screen.getByTestId('v')).toHaveTextContent('5%');
  });
});

describe('fill animation', () => {
  afterEach(() => jest.restoreAllMocks());

  test('does not animate on first render', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    render(<Progress value={40} />);
    expect(spy).not.toHaveBeenCalled();
  });

  test('eases to a new value with the system reduce-motion setting', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    const { rerender } = render(<Progress value={40} />);
    rerender(<Progress value={70} />);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0]).toBe(70);
    expect(spy.mock.calls[0][1]).toMatchObject({ duration: 150, reduceMotion: reanimated.ReduceMotion.System });
    expect(screen.getByTestId('progress-indicator')).toHaveStyle({ width: '70%' });
  });

  test('re-rendering with the same value does not animate', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    const { rerender } = render(<Progress value={40} />);
    rerender(<Progress value={40} style={{ marginTop: 1 }} />);
    expect(spy).not.toHaveBeenCalled();
  });

  test('going indeterminate empties the fill without animating', () => {
    const spy = jest.spyOn(reanimated, 'withTiming');
    const { rerender } = render(<Progress value={40} />);
    rerender(<Progress value={null} />);
    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByTestId('progress-indicator')).toHaveStyle({ width: '0%' });
  });
});
