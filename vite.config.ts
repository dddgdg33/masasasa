import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import viteCompression from 'vite-plugin-compression';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  return {
    plugins: [
      react(),
      viteCompression({
        algorithm: 'gzip',
        ext: '.gz',
        threshold: 2048,
        deleteOriginFile: false
      })
    ],
    test: {
      globals: true,
      environment: 'jsdom',
      include: ['**/*.{test,spec}.{ts,tsx}'],
      exclude: ['node_modules', 'dist', 'scripts/idk'],
    },
    // Server configuration for AI Studio
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true,
      hmr: {
        overlay: false // Disable error overlay for better performance
      }
    },
    define: {
      'process.env': {},
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@components': path.resolve(__dirname, './src/components'),
        '@features': path.resolve(__dirname, './src/features'),
        '@layouts': path.resolve(__dirname, './src/layouts'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@utils': path.resolve(__dirname, './src/utils'),
        '@services': path.resolve(__dirname, './src/services'),
        '@types': path.resolve(__dirname, './src/types'),
        '@contexts': path.resolve(__dirname, './src/contexts'),
      }
    },
    esbuild: {
      drop: mode === 'production' ? ['console', 'debugger'] : [],
      legalComments: 'none',
    },
    build: {
      outDir: path.resolve(__dirname, 'dist'),
      target: 'esnext',
      minify: 'esbuild',
      cssMinify: true,
      chunkSizeWarningLimit: 1200,
      rollupOptions: {
        output: {
          manualChunks(id) {
            // Vendor core - split by package for better caching
            if (id.includes('node_modules')) {
              if (id.includes('@supabase')) return 'vendor-supabase';
              if (id.includes('react-dom')) return 'vendor-react-dom';
              if (id.includes('react/') || id === '\x00commonjsHelpers.js' || id.includes('node_modules/react/')) return 'vendor-react';
              if (id.includes('lucide-react')) return 'vendor-lucide';
              if (id.includes('@tanstack')) return 'vendor-react-query';
              if (id.includes('@capacitor')) return 'vendor-capacitor';
              if (id.includes('qrcode.react')) return 'vendor-qrcode';
              if (id.includes('node_modules/pdfjs-dist/')) return 'vendor-pdfjs';
              if (id.includes('node_modules/html2canvas/')) return 'vendor-html2canvas';
              if (id.includes('node_modules/jspdf/')) return 'vendor-jspdf';
              if (
                id.includes('node_modules/canvg/') ||
                id.includes('node_modules/rgbcolor/') ||
                id.includes('node_modules/stackblur-canvas/') ||
                id.includes('node_modules/svg-pathdata/')
              ) return 'vendor-canvg';
              if (id.includes('node_modules/dompurify/')) return 'vendor-dompurify';
              if (id.includes('node_modules/core-js/') || id.includes('node_modules/regenerator-runtime/')) return 'vendor-polyfills';
              if (id.includes('node_modules/pako/')) return 'vendor-pako';
              if (
                id.includes('node_modules/exceljs/') ||
                id.includes('node_modules/jszip/') ||
                id.includes('node_modules/fast-csv/') ||
                id.includes('node_modules/archiver/') ||
                id.includes('node_modules/sax/')
              ) return 'vendor-exceljs';
              return 'vendor-others';
            }
            // Don't split types.ts or constants.tsx - keep them in main bundle to avoid circular deps
            if (id.includes('/types.ts') || id.includes('/constants.tsx')) {
              return undefined; // Keep in main bundle
            }
            // Let Rollup handle dynamic imports for pages automatically to prevent circular chunks
            return undefined;
          }
        }
      }
    }
  };
});
