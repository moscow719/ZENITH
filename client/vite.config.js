import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, '/');
          if (normalizedId.includes('/node_modules/three/')) {
            return 'three-vendor';
          }
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(normalizedId)) {
            return 'react-vendor';
          }
        },
      },
    },
  },
});
