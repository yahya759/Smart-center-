import { useSyncExternalStore } from 'react';

export type ThemeChoice = 'light' | 'dark' | 'system';
const KEY = 'smc_theme';
const listeners = new Set<() => void>();

export function getThemeChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}
export function resolveTheme(choice: ThemeChoice): 'light' | 'dark' {
  if (choice === 'system') return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  return choice;
}
export function applyTheme(choice: ThemeChoice = getThemeChoice()) {
  const t = resolveTheme(choice);
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#0A1020' : '#0F2A6B');
}
export function setThemeChoice(choice: ThemeChoice) {
  try {
    if (choice === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch { /* ignore */ }
  applyTheme(choice);
  listeners.forEach((l) => l());
}

// يتابع تغيّر إعداد النظام عندما يكون الاختيار "تلقائي"
if (typeof window !== 'undefined') {
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (getThemeChoice() === 'system') { applyTheme('system'); listeners.forEach((l) => l()); }
  });
}

export function useThemeChoice(): ThemeChoice {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    getThemeChoice,
    () => 'system' as ThemeChoice
  );
}
