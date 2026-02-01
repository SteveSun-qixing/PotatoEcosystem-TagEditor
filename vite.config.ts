import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@components': path.resolve(__dirname, 'src/components'),
      '@composables': path.resolve(__dirname, 'src/composables'),
      '@core': path.resolve(__dirname, 'src/core'),
      '@types': path.resolve(__dirname, 'src/types'),
      '@utils': path.resolve(__dirname, 'src/utils'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/index.ts'),
      name: 'ChipsTagEditor',
      fileName: (format) => `tag-editor.${format}.js`,
    },
    rollupOptions: {
      external: ['vue', '@chips/core', '@chips/foundation'],
      output: {
        globals: {
          vue: 'Vue',
          '@chips/core': 'ChipsCore',
          '@chips/foundation': 'ChipsFoundation',
        },
      },
    },
  },
  server: {
    port: 3000,
    open: true,
  },
});
