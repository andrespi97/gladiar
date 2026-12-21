// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// TODO: confirmar el dominio definitivo (sale del email hola@gladiar.com del borrador).
const SITE_URL = 'https://gladiar.com';

// https://astro.build/config
export default defineConfig({
	site: SITE_URL,
	integrations: [react(), sitemap()],
	// Fuentes autoalojadas: se descargan en el build y se sirven desde el propio dominio (sin llamadas a Google).
	fonts: [
		{
			provider: fontProviders.google(),
			name: 'Sora',
			cssVariable: '--font-sora',
			weights: [300, 400, 500, 600],
			styles: ['normal'],
			subsets: ['latin', 'latin-ext'],
			fallbacks: ['system-ui', 'sans-serif'],
		},
		{
			provider: fontProviders.google(),
			name: 'Geist Mono',
			cssVariable: '--font-geist-mono',
			weights: [300],
			styles: ['normal'],
			subsets: ['latin'],
			fallbacks: ['ui-monospace', 'monospace'],
		},
	],
});
