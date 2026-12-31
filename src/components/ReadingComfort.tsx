import React, { useEffect, useRef, useState } from 'react';
import { ALargeSmall } from 'lucide-react';
import { useTheme, type PageColour, type TextSize } from '../context/ThemeContext';

const PAGES: { value: PageColour; label: string; swatch: string }[] = [
  { value: 'light', label: 'Light', swatch: 'bg-[#f4f7f6] text-[#1a262c]' },
  { value: 'warm', label: 'Warm', swatch: 'bg-[#fbf1e4] text-[#241f1a]' },
  { value: 'dark', label: 'Dark', swatch: 'bg-[#1a262c] text-[#e9eeee]' },
];
const SIZES: { value: TextSize; label: string; sample: string }[] = [
  { value: 'normal', label: 'Normal', sample: 'text-[16px]' },
  { value: 'large', label: 'Large', sample: 'text-[19px]' },
  { value: 'larger', label: 'Larger', sample: 'text-[22px]' },
];

const choice = (selected: boolean) =>
  `flex flex-col items-center gap-1.5 p-2 rounded-xl border text-2xs font-medium cursor-pointer transition-colors has-focus-visible:outline-2 has-focus-visible:outline-brand-500 ${
    selected
      ? 'border-teal-600 dark:border-teal-400 bg-teal-50 dark:bg-teal-950 text-teal-900 dark:text-teal-50'
      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
  }`;

/** Page colour and text size. People differ in what reads easily, so students choose. */
export const ReadingComfort: React.FC = () => {
  const { page, setPage, textSize, setTextSize } = useTheme();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="sm:relative">
      <button
        ref={button}
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Reading comfort: page colour and text size"
        title="Reading comfort"
        className="flex items-center justify-center w-10 h-10 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
      >
        <ALargeSmall className="w-5 h-5" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute right-4 sm:right-0 top-full sm:mt-2 w-72 max-w-[calc(100%-2rem)] sm:max-w-none z-50 p-4 space-y-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-lg animate-in">
          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-slate-900 dark:text-white">Page colour</legend>
            <div className="grid grid-cols-3 gap-2">
              {PAGES.map((option) => (
                <label key={option.value} className={choice(page === option.value)}>
                  <input
                    type="radio"
                    name="page-colour"
                    className="sr-only"
                    checked={page === option.value}
                    onChange={() => setPage(option.value)}
                  />
                  <span
                    aria-hidden="true"
                    className={`w-full h-10 rounded-lg border border-slate-300 dark:border-slate-600 flex items-center justify-center text-[17px] ${option.swatch}`}
                  >
                    Aa
                  </span>
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold text-slate-900 dark:text-white">Text size</legend>
            <div className="grid grid-cols-3 gap-2">
              {SIZES.map((option) => (
                <label key={option.value} className={choice(textSize === option.value)}>
                  <input
                    type="radio"
                    name="text-size"
                    className="sr-only"
                    checked={textSize === option.value}
                    onChange={() => setTextSize(option.value)}
                  />
                  <span aria-hidden="true" className={`h-8 flex items-center ${option.sample}`}>
                    Aa
                  </span>
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}
    </div>
  );
};
