import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { sitePlugin } from './vite-plugin-site.js'
import { DEFAULT_SITE_URL } from './src/pageMeta.js'
import { apiPlugin } from './vite-plugin-api.js'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  return {
    plugins: [
      react(),
      apiPlugin(),
      sitePlugin({
        // The live address. Unset: https://firehorse-tan.vercel.app (DEFAULT_SITE_URL, src/pageMeta.js).
        siteUrl: env.VITE_SITE_URL?.replace(/\/+$/, '') || DEFAULT_SITE_URL,
      }),
    ],
  }
})
