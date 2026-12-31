import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';

// Menjalankan /api/auth saat `npm run dev` (di Vercel ditangani otomatis).
const devApi = (): Plugin => ({
  name: 'dev-api',
  configureServer(server) {
    server.middlewares.use('/api/auth', async (req, res) => {
      const reply = { status(c: number) { res.statusCode = c; return reply; }, json(d: unknown) { res.setHeader('content-type', 'application/json'); res.end(JSON.stringify(d)); } };
      try {
        let raw = '';
        for await (const chunk of req) raw += chunk;
        const mod = await server.ssrLoadModule('/api/auth.ts');
        await mod.default({ method: req.method, headers: req.headers, body: JSON.parse(raw || '{}') }, reply);
      } catch (e) { console.error(e); reply.status(500).json({ error: 'Server belum dikonfigurasi.' }); }
    });
  },
});

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return { plugins: [react(), tailwind(), devApi()] };
});
