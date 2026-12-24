import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import cities from './api/cities.js';
import chat from './api/chat.js';

// Runs the Vercel functions during `npm run dev`
const localApi = { name: 'local-api', configureServer(server) {
  for (const [path, handler] of [['/api/cities', cities], ['/api/chat', chat]])
    server.middlewares.use(path, async (req, res) => {
      let raw = ''; for await (const c of req) raw += c;
      try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
      res.status = code => { res.statusCode = code; return res; };
      res.json = d => { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(d)); };
      await handler(req, res);
    });
} };

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return { plugins: [react(), localApi] };
});
