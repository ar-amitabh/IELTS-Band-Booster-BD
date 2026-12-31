import React, { createContext, useContext, useState, useEffect } from 'react';

/** "Reading comfort": the page colour and text size a student picked, kept on this device. */
export type PageColour = 'light' | 'warm' | 'dark';
export type TextSize = 'normal' | 'large' | 'larger';

const PAGE_KEY = 'ielts_prepmaster_theme_v1';
const TEXT_KEY = 'ielts_prepmaster_text_size_v1';
const TOP_BAR: Record<PageColour, string> = { light: '#ffffff', warm: '#fffaf3', dark: '#111a1f' };

interface ThemeContextType {
  page: PageColour;
  setPage: (page: PageColour) => void;
  textSize: TextSize;
  setTextSize: (size: TextSize) => void;
}

const ThemeContext = createContext<ThemeContextType | null>(null);

function read<T extends string>(key: string, allowed: readonly T[]): T | null {
  try {
    return allowed.find((value) => value === localStorage.getItem(key)) ?? null;
  } catch {
    return null;
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage is blocked: the choice lasts until the page closes.
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [page, setPage] = useState<PageColour>(
    () =>
      read(PAGE_KEY, ['light', 'warm', 'dark'] as const) ??
      (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  );
  const [textSize, setTextSize] = useState<TextSize>(
    () => read(TEXT_KEY, ['normal', 'large', 'larger'] as const) ?? 'normal',
  );

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', page === 'dark');
    root.classList.toggle('light', page !== 'dark');
    root.setAttribute('data-theme', page);
    root.style.colorScheme = page === 'dark' ? 'dark' : 'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', TOP_BAR[page]);
    save(PAGE_KEY, page);
  }, [page]);

  useEffect(() => {
    document.documentElement.setAttribute('data-text-size', textSize);
    save(TEXT_KEY, textSize);
  }, [textSize]);

  return <ThemeContext.Provider value={{ page, setPage, textSize, setTextSize }}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
