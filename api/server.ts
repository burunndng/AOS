/**
 * api/server.ts — Local development API server.
 *
 * Runs the Vercel serverless functions in `api/` on http://localhost:3001,
 * matching vite.config.ts's `/api` proxy target. This lets AI features
 * (openrouter proxy, embeddings, forum bot) work in local dev using the same
 * handler code that Vercel deploys.
 *
 * Usage:  npm run dev:api   (or: npx tsx api/server.ts)
 *
 * The handlers are read from `.env.local` (OPENROUTER_API_KEY, etc.) so a
 * local key file keeps secrets out of the bundle.
 */

import { createServer, IncomingMessage, ServerResponse } from 'node:http';
import { loadEnv } from 'vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env.local so server-side handlers see OPENROUTER_API_KEY etc.
try {
  const env = loadEnv('development', path.resolve(__dirname, '..'), '');
  Object.assign(process.env, env);
} catch {
  // vite loadEnv is best-effort; missing keys will surface as clear 500s.
}

const PORT = Number(process.env.PORT || 3001);
const API_DIR = path.resolve(__dirname);

// File name → route path for both default-export handlers and named exports.
const HANDLERS: Record<string, string> = {
  'openrouter-proxy.ts': '/api/openrouter-proxy',
  'openrouter-models.ts': '/api/openrouter-models',
  'openrouter-embeddings.ts': '/api/openrouter-embeddings',
  'deepinfra-proxy.ts': '/api/deepinfra-proxy',
  'forum-bot.ts': '/api/forum-bot',
  'initialize-bot.ts': '/api/initialize-bot',
  'redeem-code.ts': '/api/redeem-code',
  'delete-account.ts': '/api/delete-account',
  'lemonsqueezy-webhook.ts': '/api/lemonsqueezy-webhook',
  'rag-storage.ts': '/api/rag-storage',
};

type VercelHandler = (req: IncomingMessage, res: ServerResponse) => void | Promise<void>;

/** Parse the JSON request body, injecting it as `req.body` (Vercel contract). */
function readBody(req: IncomingMessage): Promise<void> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString();
      if (raw.length > 5 * 1024 * 1024) req.destroy(); // 5MB guard
    });
    req.on('end', () => {
      try {
        (req as any).body = raw ? JSON.parse(raw) : {};
      } catch {
        (req as any).body = { raw };
      }
      resolve();
    });
    req.on('error', () => {
      (req as any).body = {};
      resolve();
    });
  });
}

/** Wrap Node ServerResponse with the Vercel .status()/.json() helpers. */
function vercelRes(res: ServerResponse): ServerResponse {
  (res as any).status = function (code: number) {
    res.statusCode = code;
    return res;
  };
  (res as any).json = function (payload: unknown) {
    if (!res.headersSent) {
      res.setHeader('Content-Type', 'application/json');
    }
    res.end(JSON.stringify(payload));
  };
  return res;
}

function notFound(res: ServerResponse): void {
  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ error: 'Not Found', details: 'No local handler for this route' }));
}

async function main() {
  // Route table by path only; handlers enforce their own HTTP methods
  // (Vercel contract: non-POST → 405 from the handler itself).
  const routes: Array<{ path: string; handler: VercelHandler }> = [];

  await Promise.all(
    Object.entries(HANDLERS).map(async ([file, routePath]) => {
      try {
        const mod: any = await import(path.join(API_DIR, file));
        const handler = mod.default || mod.handler || mod[file.replace('.ts', '')];
        if (typeof handler === 'function') {
          routes.push({ path: routePath, handler });
          console.log(`[api-server] Routed ${routePath}`);
        } else {
          console.warn(`[api-server] ${file} has no usable handler, skipping`);
        }
      } catch (err) {
        console.error(`[api-server] Failed to load ${file}:`, err);
      }
    })
  );

  const server = createServer(async (req, res) => {
    const url = (req.url || '/').split('?')[0];
    const route = routes.find((r) => r.path === url);

    if (!route) {
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        return res.end();
      }
      if (req.method === 'GET' && url === '/health') {
        res.setHeader('Content-Type', 'application/json');
        return res.end(JSON.stringify({ ok: true, service: 'auraos-api' }));
      }
      return notFound(res);
    }

    await readBody(req);
    try {
      await route.handler(req, vercelRes(res));
    } catch (err) {
      console.error(`[api-server] Handler error for ${url}:`, err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: 'Internal Server Error' }));
      }
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`[api-server] AuraOS local API listening on http://localhost:${PORT}`);
  });
}

main();