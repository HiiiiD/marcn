import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { AppState, Dimensions, PixelRatio } from 'react-native';

const FontScaleContext = createContext<number | undefined>(undefined);

/** Opt-in: wrap the app so `Text` remounts when the system font size changes while the app runs (Android keeps stale measurements otherwise). */
export function FontScaleProvider({ children }: { children?: ReactNode }) {
  const [scale, setScale] = useState(() => PixelRatio.getFontScale());
  useEffect(() => {
    const sync = () => setScale(PixelRatio.getFontScale());
    const dimensions = Dimensions.addEventListener('change', sync);
    const appState = AppState.addEventListener('change', (state) => state === 'active' && sync());
    return () => {
      dimensions.remove();
      appState.remove();
    };
  }, []);
  return <FontScaleContext.Provider value={scale}>{children}</FontScaleContext.Provider>;
}

/** The current font scale to key remounts on, or `undefined` without a `FontScaleProvider`. */
export function useFontScaleKey() {
  return useContext(FontScaleContext);
}
