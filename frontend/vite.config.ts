import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), '');
    return {
      define: {
        // This is just generic value for the GEMINI API key.
        // This is not used at all, and can be ignored!
        'process.env.API_KEY' : JSON.stringify('api-key-this-is-not-used-can-be-ignored!'),
      },
      server: {
        proxy: {
          '/api': {
            target: 'http://127.0.0.1:5000',
            changeOrigin: true,
            configure: (proxy) => {
              proxy.on('error', (err) => {
                // Gracefully suppress ECONNREFUSED log cascades during server restarts
              });
            }
          },
          '/api-proxy': {
            target: 'http://127.0.0.1:5000',
            changeOrigin: true,
            configure: (proxy) => {
              proxy.on('error', (err) => {
                // Gracefully suppress
              });
            }
          },
          '/ws-proxy': {
            target: 'ws://127.0.0.1:5000',
            ws: true,
            configure: (proxy) => {
              proxy.on('error', (err) => {
                // Gracefully suppress
              });
            }
          },
        },
      },
      plugins: react(),
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
          'react': path.resolve(__dirname, './node_modules/react'),
          'react-dom': path.resolve(__dirname, './node_modules/react-dom'),
        }
      },
      build: {
        chunkSizeWarningLimit: 800,
        rollupOptions: {
          output: {
            manualChunks(id) {
              if (id.includes('node_modules')) {
                if (id.includes('lucide-react')) {
                  return 'vendor-icons';
                }
                if (id.includes('react') || id.includes('react-dom') || id.includes('react-router-dom')) {
                  return 'vendor-react';
                }
                return 'vendor-libs';
              }
            }
          }
        }
      }
    };
});

