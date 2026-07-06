import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  // Use '/' only if the repo is YOUR_USERNAME.github.io
  base: process.env.GITHUB_PAGES === 'true' ? '/hexmap/' : '/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    watch: {
      // Native fsevents can silently fail on some macOS setups (low fd limits,
      // corporate sync). Polling is slower but reliably detects editor saves.
      usePolling: true,
      interval: 300,
    },
  },
});