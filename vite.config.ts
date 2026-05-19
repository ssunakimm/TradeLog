import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default async () => {
  const reactPlugin = await import('@vitejs/plugin-react');
  return defineConfig({
    plugins: [reactPlugin.default()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './'),
      },
    },
  });
};
