import { defineConfig } from 'vite';
import { resolve } from 'node:path';

const pages = [
  'saas',
  'portfolio',
  'dashboard',
  'storefront',
  'auth',
  'editorial',
  'developer-docs',
  'startup',
];
export default defineConfig({
  base: './',
  plugins: [
    {
      name: 'local-docs-entry',
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          if (request.url?.split('?')[0] === '/') {
            response.writeHead(302, { Location: '/docs/' });
            response.end();
            return;
          }
          next();
        });
      },
    },
  ],
  server: { port: 4173, strictPort: true, open: false },
  build: {
    outDir: 'build',
    sourcemap: true,
    rollupOptions: {
      input: Object.fromEntries([
        ['docs', resolve('docs/index.html')],
        ...pages.map((name) => [name, resolve('examples', name, 'index.html')]),
      ]),
    },
  },
});
