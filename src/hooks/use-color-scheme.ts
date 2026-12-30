import { useSyncExternalStore } from 'react';
import { Appearance, useColorScheme as useSystemColorScheme } from 'react-native';

export type ThemePreference = 'light' | 'dark' | 'system';

let overrideMode: ThemePreference = 'light';
const listeners = new Set<() => void>();

export function setThemePreference(mode: ThemePreference) {
  overrideMode = mode;
  if (typeof Appearance.setColorScheme === 'function') {
    Appearance.setColorScheme(mode === 'system' ? 'unspecified' : mode);
  }
  listeners.forEach((fn) => fn());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getOverride() {
  return overrideMode;
}

export function useColorScheme(): 'light' | 'dark' {
  const mode = useSyncExternalStore(subscribe, getOverride, getOverride);
  const system = useSystemColorScheme();
  if (mode === 'light' || mode === 'dark') return mode;
  return system === 'dark' ? 'dark' : 'light';
}
