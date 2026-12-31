import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Messenger and Facebook only show a link preview image when its URL is absolute.
 * The address is read at build time: SITE_URL if you set it (for a custom domain),
 * otherwise the onrender.com address that Render provides.
 */
function absoluteSiteUrl() {
  const site = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
  return {
    name: 'absolute-site-url',
    transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', site),
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), absoluteSiteUrl()],
  build: { target: 'es2020' },
});
