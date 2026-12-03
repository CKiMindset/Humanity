import path from 'node:path';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig(({ mode }) => {
	return {
		root: import.meta.dirname,
		plugins: [vue()],
		resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
		build: {
			target: 'baseline-widely-available',
			minify: 'oxc',
			cssMinify: 'lightningcss',
			sourcemap: false,
			emptyOutDir: true,
		},
		server: {
			proxy: {
				'/api': 'http://localhost:3000'
			},
		},
	};
});
