import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

// Every top-level .html file is its own page. React Bits effects mount as
// small "islands" on top of the plain HTML, so the pages read fine without JS.
const pages = Object.fromEntries(
  readdirSync(__dirname)
    .filter(f => f.endsWith('.html'))
    .map(f => [f.replace(/\.html$/, ''), resolve(__dirname, f)])
);

export default defineConfig({
  base: './',
  plugins: [react()],
  build: { rollupOptions: { input: pages } }
});
