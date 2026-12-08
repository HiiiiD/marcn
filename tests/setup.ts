import 'react-native-gesture-handler/jestSetup';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(() => 'light'),
}));

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'));
const mockReducedMotion = jest.fn(() => false);
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const mock = require('react-native-reanimated/mock');
  const reads: { current: Set<unknown> | null } = { current: null };
  const blends = { current: false };
  const lerp = (x: number, input: number[], output: number[]) => {
    const i = Math.max(0, Math.min(input.length - 2, input.findIndex((v, n) => x <= v || n === input.length - 1) - 1));
    const t = (Math.min(Math.max(x, input[0]), input[input.length - 1]) - input[i]) / (input[i + 1] - input[i]);
    return { i, t, a: output[i], b: output[i + 1] };
  };
  return {
    ...mock,
    Easing: { ...mock.Easing, bezierFn: () => (t: number) => t },
    useReducedMotion: mockReducedMotion,
    useSharedValue: (init: unknown) => {
      const ref = React.useRef(null);
      if (!ref.current) {
        const box = { current: init, subscribers: new Set<() => void>() };
        ref.current = {
          get value() {
            reads.current?.add(box);
            return box.current;
          },
          set value(v: unknown) {
            if (v === box.current) return;
            box.current = v;
            box.subscribers.forEach((notify) => notify());
          },
          get() {
            return box.current;
          },
          set(v: unknown) {
            this.value = typeof v === 'function' ? (v as Function)(box.current) : v;
          },
          box,
        };
      }
      // Values nobody follows keep the stock mock's behaviour: they start over on every render.
      if (ref.current.box.subscribers.size === 0) ref.current.box.current = init;
      return ref.current;
    },
    // Only styles that blend colors follow their shared values; withTiming settles at once, so the next render shows the end state.
    useAnimatedStyle: (cb: () => unknown) => {
      const [, force] = React.useReducer((n: number) => n + 1, 0);
      const seen = new Set<{ subscribers: Set<() => void> }>();
      const outer = reads.current;
      reads.current = seen;
      blends.current = false;
      const style = cb();
      reads.current = outer;
      const followed = blends.current ? seen : new Set<{ subscribers: Set<() => void> }>();
      const snapshot = [...followed].map((box: any) => box.current);
      React.useEffect(() => {
        followed.forEach((box) => box.subscribers.add(force));
        if ([...followed].some((box: any, i) => box.current !== snapshot[i])) force();
        return () => followed.forEach((box) => box.subscribers.delete(force));
      });
      return style;
    },
    interpolate: (x: number, input: number[], output: number[]) => {
      blends.current = true;
      const { t, a, b } = lerp(x, input, output);
      return a + (b - a) * t;
    },
    interpolateColor: (x: number, input: number[], output: string[]) => {
      blends.current = true;
      const { t, a, b } = lerp(x, input, output as unknown as number[]);
      return t >= 1 ? b : a;
    },
  };
});

afterEach(() => {
  const useColorScheme = require('react-native/Libraries/Utilities/useColorScheme').default as jest.Mock;
  useColorScheme.mockReturnValue('light');
});

const safeArea = require('react-native-safe-area-context');
const defaultInsets = safeArea.useSafeAreaInsets.getMockImplementation();
afterEach(() => safeArea.useSafeAreaInsets.mockImplementation(defaultInsets));

afterEach(() => mockReducedMotion.mockReturnValue(false));
