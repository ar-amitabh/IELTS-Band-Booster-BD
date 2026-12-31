import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

/**
 * The static demo talks to one outside service only: OpenRouter, and only when a
 * student adds their own key. This tells the browser to refuse every other
 * connection, so a mistake in the code or a package can't send the key elsewhere.
 * Other builds skip it, because forks may use Firebase or their own server.
 */
const DEMO_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "connect-src 'self' https://openrouter.ai",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data: blob:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const demoPolicy: Plugin = {
  name: 'demo-content-security-policy',
  transformIndexHtml: () => [
    {tag: 'meta', attrs: {'http-equiv': 'Content-Security-Policy', content: DEMO_POLICY}, injectTo: 'head-prepend'},
  ],
};

export default defineConfig(({mode}) => {
  return {
    // BASE_PATH lets the static demo live under /<repo-name>/ on GitHub Pages.
    base: process.env.BASE_PATH || '/',
    plugins: [react(), tailwindcss(), mode === 'demo' && demoPolicy],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
