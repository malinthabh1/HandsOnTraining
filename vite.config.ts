import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH lets the same build run on Vercel ("/") or GitHub Pages ("/<repo>/").
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
});
