import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Listen on all network interfaces (0.0.0.0)
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
        secure: false,
        configure: (proxy) => {
          proxy.on('error', (err, _req, res) => {
            console.error('\n⚠️ [Vite Proxy Error] Could not connect to MealGenie backend at http://localhost:3001:', err.message);
            console.error('👉 Make sure the backend is running! Start both using: npm run dev\n');
            if (res && res.writeHead && !res.headersSent) {
              res.writeHead(502, { 'Content-Type': 'application/json' });
              res.end(JSON.stringify({
                success: false,
                message: 'MealGenie backend is not running on port 3001. Please start both servers using "npm run dev".'
              }));
            }
          });
        }
      }
    }
  }
})
