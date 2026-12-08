import { createContext, useContext } from 'react';

export type ProgressContextValue = {
  // Clamped to [min, max]; null while indeterminate.
  value: number | null;
  min: number;
  max: number;
  setLabel: (label: string | undefined) => void;
};

export const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('Progress parts must be used inside <Progress>');
  return ctx;
}
