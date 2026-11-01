import { defineConfig } from 'vite'

export default defineConfig({
  base: '/',
  server: {
    host: true,
    port: 5173,
    open: false
  },
  preview: {
    host: true,
    port: 4173
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    assetsDir: 'assets',
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          vendor: ['gsap', 'lenis']
        }
      }
    }
  }
})
