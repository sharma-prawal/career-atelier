import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv, type Connect, type Plugin } from 'vite';

const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';

const FORWARDED_RATE_HEADERS = [
  'x-ratelimit-limit-requests',
  'x-ratelimit-remaining-requests',
  'x-ratelimit-reset-requests',
  'x-ratelimit-limit-tokens',
  'x-ratelimit-remaining-tokens',
  'x-ratelimit-reset-tokens',
  'retry-after',
];

async function readRequestBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function resolveEnvGroqKey(env: Record<string, string>): string {
  return (
    env.GROQ_API_KEY?.trim() ||
    env.VITE_GROQ_API_KEY?.trim() ||
    process.env.GROQ_API_KEY?.trim() ||
    process.env.VITE_GROQ_API_KEY?.trim() ||
    ''
  );
}

function resolveEnvGroqModel(env: Record<string, string>): string {
  return (
    env.GROQ_MODEL?.trim() ||
    env.VITE_GROQ_MODEL?.trim() ||
    process.env.GROQ_MODEL?.trim() ||
    process.env.VITE_GROQ_MODEL?.trim() ||
    'openai/gpt-oss-120b'
  );
}

function attachGroqProxy(middlewares: Connect.Server, env: Record<string, string>) {
  middlewares.use('/api/groq', async (req: IncomingMessage, res: ServerResponse) => {
    const incomingUrl = req.url ?? '/';
    const cleanPath = incomingUrl.startsWith('/') ? incomingUrl : `/${incomingUrl}`;
    const envKey = resolveEnvGroqKey(env);
    const defaultModel = resolveEnvGroqModel(env);

    // Non-secret status probe so the UI knows immediately if GROQ_API_KEY is configured in env
    if (cleanPath === '/status' || cleanPath.startsWith('/status?')) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          configured: Boolean(envKey),
          source: envKey ? 'env' : 'none',
          defaultModel,
        }),
      );
      return;
    }

    const headerKey = req.headers['x-groq-api-key'];
    const apiKey = envKey || (Array.isArray(headerKey) ? headerKey[0] : headerKey)?.trim() || '';

    if (!apiKey) {
      res.statusCode = 401;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: {
            message:
              'GROQ_API_KEY was not found in environment variables. Export GROQ_API_KEY or add it to .env.local and restart Vite.',
          },
        }),
      );
      return;
    }

    const targetUrl = `${GROQ_BASE_URL}${cleanPath}`;

    try {
      const method = (req.method ?? 'GET').toUpperCase();
      const hasBody = method !== 'GET' && method !== 'HEAD';
      const bodyBuffer = hasBody ? await readRequestBody(req) : undefined;

      const headers: Record<string, string> = {
        Authorization: `Bearer ${apiKey}`,
      };
      if (typeof req.headers['content-type'] === 'string') {
        headers['Content-Type'] = req.headers['content-type'];
      }

      const upstream = await fetch(targetUrl, {
        method,
        headers,
        body: bodyBuffer && bodyBuffer.length > 0 ? new Uint8Array(bodyBuffer) : undefined,
      });

      res.statusCode = upstream.status;
      const contentType = upstream.headers.get('content-type');
      if (contentType) {
        res.setHeader('Content-Type', contentType);
      }

      for (const headerName of FORWARDED_RATE_HEADERS) {
        const value = upstream.headers.get(headerName);
        if (value) {
          res.setHeader(headerName, value);
        }
      }

      if (contentType?.includes('text/event-stream')) {
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
      }

      if (!upstream.body) {
        res.end();
        return;
      }

      const nodeStream = Readable.fromWeb(
        upstream.body as unknown as import('node:stream/web').ReadableStream,
      );
      nodeStream.on('error', () => {
        if (!res.writableEnded) {
          res.end();
        }
      });
      nodeStream.pipe(res);
    } catch (error) {
      res.statusCode = 502;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: {
            message:
              error instanceof Error
                ? `Local Groq proxy could not reach api.groq.com: ${error.message}`
                : 'Local Groq proxy failed to reach Groq API.',
          },
        }),
      );
    }
  });
}

function groqProxyPlugin(env: Record<string, string>): Plugin {
  return {
    name: 'local-groq-proxy',
    configureServer(server) {
      attachGroqProxy(server.middlewares, env);
    },
    configurePreviewServer(server) {
      attachGroqProxy(server.middlewares, env);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), tailwindcss(), groqProxyPlugin(env)],
  };
});
