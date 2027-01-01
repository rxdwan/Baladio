import { defineConfig, build as viteBuild } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { writeFileSync } from 'fs';
import { fileURLToPath, URL } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const enableSourcemaps = process.env.VITE_SOURCEMAP === 'true';

function buildSplashBundlePlugin() {
  let ran = false;
  return {
    name: 'build-electron-splash',
    async closeBundle() {
      if (ran) return;
      ran = true;

      const outDir = resolve(__dirname, 'public/dist');
      // Build splash as a self-contained IIFE + CSS so Electron can load it via file:// before Express starts
      await viteBuild({
        configFile: false,
        plugins: [react()],
        publicDir: false,
        build: {
          outDir,
          emptyOutDir: false,
          sourcemap: false,
          cssCodeSplit: false,
          lib: {
            entry: resolve(__dirname, 'src/splash-main.jsx'),
            name: 'BaladioSplash',
            formats: ['iife'],
            fileName: () => 'splash.iife.js',
          },
          rollupOptions: {
            output: {
              assetFileNames: (assetInfo) => {
                if (assetInfo.name && assetInfo.name.endsWith('.css')) return 'splash.css';
                return 'assets/[name]-[hash][extname]';
              },
            },
          },
        },
        define: {
          'process.env.NODE_ENV': JSON.stringify('production'),
        },
      });

      const splashHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Baladio - Starting Core</title>
  <link rel="stylesheet" href="./splash.css">
</head>
<body>
  <div id="splash-root"></div>
  <script defer src="./splash.iife.js"></script>
</body>
</html>
`;
      writeFileSync(resolve(outDir, 'splash.html'), splashHtml, 'utf8');
    },
  };
}

export default defineConfig({
  plugins: [react(), buildSplashBundlePlugin()],
  // Source root is src/
  root: resolve(__dirname, 'src'),
  // Output goes to public/dist/ so Express serves it at /dist/
  build: {
    outDir: resolve(__dirname, 'public/dist'),
    emptyOutDir: true,
    sourcemap: enableSourcemaps,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'src/index.html'),
        widget: resolve(__dirname, 'src/widget.html'),
      },
    },
  },
  publicDir: false,
  // base must be '/dist/' so built assets resolve correctly from Express
  base: '/dist/',
  server: {
    // Vite dev server proxies API calls to Express during development
    proxy: {
      '/api': 'http://localhost:3000',
      '/songs': 'http://localhost:3000',
      '/covers': 'http://localhost:3000',
      '/lyrics': 'http://localhost:3000',
      '/stems': 'http://localhost:3000',
      '/stream': 'http://localhost:3000',
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
