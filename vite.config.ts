import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { apiServerPlugin } from './server/index';

import { cloudflare } from "@cloudflare/vite-plugin";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), apiServerPlugin(), cloudflare()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
});