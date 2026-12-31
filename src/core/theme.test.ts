import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8');
const warmStart = css.indexOf('[data-theme="warm"] {');
const warmCss = css.slice(warmStart, css.indexOf('}', warmStart));

const pick = (text: string, name: string) => text.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))?.[1];
const light = (name: string) => (name === 'white' ? '#ffffff' : pick(css, name));
const warm = (name: string) => pick(warmCss, name) ?? light(name);

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

const onLight = [
  ['slate-900', 'slate-50'], ['slate-700', 'white'], ['slate-600', 'slate-50'], ['slate-500', 'white'],
  ['slate-500', 'slate-100'], ['brand-600', 'white'], ['brand-700', 'brand-50'], ['white', 'brand-700'],
  ['white', 'brand-500'], ['accent-600', 'white'], ['accent-700', 'accent-50'], ['white', 'accent-600'],
];
const onDark = [
  ['slate-100', 'slate-950'], ['slate-300', 'slate-900'], ['slate-400', 'slate-900'], ['slate-400', 'slate-800'],
  ['brand-400', 'slate-900'], ['brand-300', 'slate-800'], ['accent-400', 'slate-900'], ['accent-300', 'slate-800'],
];

test('theme: main text and button colours keep WCAG AA contrast on every page colour', () => {
  for (const [colours, pairs, page] of [[light, onLight, 'light'], [warm, onLight, 'warm'], [light, onDark, 'dark']] as const) {
    for (const [text, background] of pairs) {
      const a = colours(text);
      const b = colours(background);
      assert.ok(a && b, `${text} and ${background} exist`);
      const ratio = contrast(a, b);
      assert.ok(ratio >= 4.5, `${page}: ${text} on ${background} is ${ratio.toFixed(2)}`);
    }
  }
});
