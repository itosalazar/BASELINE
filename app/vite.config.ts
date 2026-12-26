import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import { VitePWA } from 'vite-plugin-pwa';

/** The built app may only talk to its own origin. This is what makes "it stays on this phone" enforceable. */
const contentPolicy: Plugin = {
  name: 'content-policy', apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', injectTo: 'head-prepend', attrs: { 'http-equiv': 'Content-Security-Policy', content: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'" } }],
};

export default defineConfig({
  test: { css: true },
  plugins: [react(), contentPolicy, VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icon.svg', 'icon-180.png'],
    manifest: {
      name: 'Baseline', short_name: 'Baseline', description: 'A personal instrument for noticing how you see yourself.',
      start_url: '/', display: 'standalone', orientation: 'portrait', background_color: '#0a1127', theme_color: '#0a1127',
      icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: '/icon-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }],
    },
    workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,bin,woff2}'], maximumFileSizeToCacheInBytes: 6_000_000 },
  })],
});
