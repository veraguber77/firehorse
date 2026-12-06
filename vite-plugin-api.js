import { loadEnv } from 'vite'

/**
 * Local development only: serves the Vercel functions in api/ from `npm run dev`, so the chat works
 * without the Vercel CLI. On Vercel, api/*.js are deployed as functions and this plugin isn't used.
 *
 * Server-only variables (ANTHROPIC_API_KEY) are read from .env.local into the dev server's
 * process.env. Vite never sends variables without the VITE_ prefix to the browser.
 */
export function apiPlugin() {
  return {
    name: 'firehorse-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.root, '')
      for (const name of ['ANTHROPIC_API_KEY', 'KV_REST_API_URL', 'KV_REST_API_TOKEN']) {
        if (env[name] && !process.env[name]) process.env[name] = env[name]
      }

      server.middlewares.use('/api/chat', async (req, res) => {
        try {
          const chunks = []
          for await (const chunk of req) chunks.push(chunk)
          const headers = new Headers()
          for (const [name, value] of Object.entries(req.headers)) {
            if (typeof value === 'string') headers.set(name, value)
          }
          // What Vercel would add: the visitor's address.
          if (!headers.has('x-real-ip')) headers.set('x-real-ip', req.socket.remoteAddress ?? 'local')
          const request = new Request(`http://${req.headers.host}/api/chat`, {
            method: req.method,
            headers,
            body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
          })

          const handlers = await server.ssrLoadModule('/api/chat.js')
          const handler = handlers[req.method]
          const response = handler
            ? await handler(request)
            : new Response('Method Not Allowed', { status: 405 })

          res.statusCode = response.status
          response.headers.forEach((value, name) => res.setHeader(name, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch {
          res.statusCode = 500
          res.end()
        }
      })
    },
  }
}
