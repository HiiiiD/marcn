import 'react-native-gesture-handler/jestSetup';
jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
  __esModule: true,
  default: jest.fn(() => 'light'),
}));

jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'));
const mockReducedMotion = jest.fn(() => false);
jest.mock('react-native-reanimated', () => ({
  ...require('react-native-reanimated/mock'),
  Easing: { ...require('react-native-reanimated/mock').Easing, bezierFn: () => (t: number) => t },
  useReducedMotion: mockReducedMotion,
}));

afterEach(() => {
  const useColorScheme = require('react-native/Libraries/Utilities/useColorScheme').default as jest.Mock;
  useColorScheme.mockReturnValue('light');
});

const safeArea = require('react-native-safe-area-context');
const defaultInsets = safeArea.useSafeAreaInsets.getMockImplementation();
afterEach(() => safeArea.useSafeAreaInsets.mockImplementation(defaultInsets));

afterEach(() => mockReducedMotion.mockReturnValue(false));
