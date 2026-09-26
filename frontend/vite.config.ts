import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react() as any, tailwindcss() as any],
  // Other workspaces use a different React major. Resolve UI libraries against
  // this frontend's React for both browser and static rendering builds.
  resolve: { dedupe: ['react', 'react-dom'] },
  ssr: { noExternal: ['react-router', 'react-router-dom', 'react-icons', 'lucide-react'] },
  server: {
    port: 5173,
    host: true,
    allowedHosts: [
      "*"
    ]
  }
})
