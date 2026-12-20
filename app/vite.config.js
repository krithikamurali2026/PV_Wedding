import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const wedding = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), 'wedding.json'), 'utf8')
);

const dt = new Date(`${wedding.weddingDate}T12:00:00+05:30`);
const formattedDate = new Intl.DateTimeFormat('en-IN', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: wedding.timezone || 'Asia/Kolkata',
}).format(dt);

const appTitle = `${wedding.bride.name} & ${wedding.groom.name} — ${formattedDate}`;
const citySuffix = wedding.city ? ` in ${wedding.city}` : '';
const ogTitle = wedding.city
  ? `${wedding.bride.name} & ${wedding.groom.name} • ${wedding.city}`
  : `${wedding.bride.name} & ${wedding.groom.name}`;
const appDesc = `With the blessings of our elders, ${wedding.bride.name} & ${wedding.groom.name} invite you to celebrate their wedding on ${formattedDate}${citySuffix}.`;

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'inject-wedding-meta',
      transformIndexHtml(html) {
        return html
          .replace(/__APP_TITLE__/g, appTitle)
          .replace(/__APP_DESC__/g, appDesc)
          .replace(/__APP_OG_TITLE__/g, ogTitle);
      },
    },
  ],
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'framer-motion'],
          gsap: ['gsap', 'lenis'],
          map: ['leaflet'],
          exports: ['jspdf', 'jszip'],
        },
      },
    },
  },
});
