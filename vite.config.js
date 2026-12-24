import net from 'node:net';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { app as expressApp, initDatabase, attachSocketIO } from './server/index.js';

function isPortInUse(port) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host: '127.0.0.1' });
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('error', () => {
      resolve(false);
    });
  });
}

function meditAutoBackendPlugin() {
  return {
    name: 'medit-auto-backend',
    async configureServer(server) {
      const externalApiRunning = await isPortInUse(Number(process.env.PORT || 5001));
      if (externalApiRunning) {
        return;
      }

      await initDatabase();
      attachSocketIO(server.httpServer);

      // Serve /api and /uploads directly via Express when standalone server isn't started
      server.middlewares.use((req, res, next) => {
        if (req.url?.startsWith('/api') || req.url?.startsWith('/uploads')) {
          return expressApp(req, res, next);
        }
        next();
      });

      console.log('MedIT API + OTP Service mounted inside Vite dev server');
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), meditAutoBackendPlugin()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', () => {});
        },
      },
      '/uploads': {
        target: 'http://localhost:5001',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', () => {});
        },
      },
    },
  },
});
