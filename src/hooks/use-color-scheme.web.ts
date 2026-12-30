import { useSyncExternalStore } from 'react';
import { Appearance } from 'react-native';

export type ThemePreference = 'light' | 'dark' | 'system';

let overrideMode: ThemePreference = 'light';
const listeners = new Set<() => void>();

export function setThemePreference(mode: ThemePreference) {
  overrideMode = mode;
  listeners.forEach((fn) => fn());
}

function subscribe(onStoreChange: () => void) {
  const subscription = Appearance.addChangeListener(onStoreChange);
  listeners.add(onStoreChange);
  return () => {
    subscription.remove();
    listeners.delete(onStoreChange);
  };
}

function getScheme(): 'light' | 'dark' {
  if (overrideMode === 'light' || overrideMode === 'dark') return overrideMode;
  return Appearance.getColorScheme() === 'dark' ? 'dark' : 'light';
}

export function useColorScheme(): 'light' | 'dark' {
  // Match the server's fallback during hydration before reading the browser's color scheme.
  return useSyncExternalStore(subscribe, getScheme, () => 'light');
}
