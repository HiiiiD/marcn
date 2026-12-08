import { useReducedMotion } from 'react-native-reanimated';

export const setReducedMotion = (on: boolean) => (useReducedMotion as jest.Mock).mockReturnValue(on);
