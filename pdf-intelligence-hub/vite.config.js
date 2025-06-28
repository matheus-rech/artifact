import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Define global constants for PDF.js
    global: 'globalThis',
  },
  optimizeDeps: {
    // Include PDF.js in dependency optimization
    include: ['pdfjs-dist']
  },
  server: {
    // Configure development server
    host: true,
    port: 3000,
  },
  build: {
    // Configure build options
    rollupOptions: {
      output: {
        manualChunks: {
          // Separate PDF.js into its own chunk
          'pdfjs': ['pdfjs-dist']
        }
      }
    }
  }
})
