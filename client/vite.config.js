import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const SITE_ORIGIN_TOKEN = /__SITE_ORIGIN__/g;

// Social crawlers don't run JS, so static og:image / twitter:image need an absolute URL.
// Set VITE_SITE_URL (e.g. https://atelier.example.com) to emit absolute links; otherwise
// they stay root-relative and the runtime meta hook upgrades them in the browser.
const siteOriginPlugin = (siteUrl) => ({
  name: 'atelier-site-origin',
  transformIndexHtml(html) {
    return html.replace(SITE_ORIGIN_TOKEN, siteUrl);
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const siteUrl = String(env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');

  return {
    plugins: [react(), tailwindcss(), siteOriginPlugin(siteUrl)],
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
  };
});
