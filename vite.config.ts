import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  optimizeDeps: {
    entries: ['index.html'],
    include: ['react', 'react-dom/client', 'lucide-react'],
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/scheduler/')
          ) {
            return 'vendor-react';
          }
          if (normalized.includes('/node_modules/lucide-react/')) {
            return 'vendor-icons';
          }
          if (normalized.includes('/src/story/trainingMicroSkits')) {
            return 'story-skits';
          }
          if (normalized.includes('/src/story/')) {
            return 'story-routes';
          }
          if (
            normalized.includes('/src/simulationEngine') ||
            normalized.includes('/src/mockData')
          ) {
            return 'sim-core';
          }
          return undefined;
        },
      },
    },
  },
  server: {
    watch: {
      ignored: [
        '**/Sofia_Video/**',
        '**/src/characters/**/*.mov',
        '**/src/characters/**/*.mp4',
        '**/src/characters/**/*.kra',
        '**/src/characters/**/*.png',
        '**/src/characters/**/*.png~',
      ],
    },
    warmup: {
      clientFiles: [
        './src/main.tsx',
        './src/App.tsx',
        './src/components/HomeScreen.tsx',
        './src/index.css',
      ],
    },
  },
})

