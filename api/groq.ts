import type { IncomingMessage, ServerResponse } from 'node:http';
import { Readable } from 'node:stream';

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

async function readRawBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function getSubpath(req: IncomingMessage): string {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const queryPath = url.searchParams.get('subpath');
  if (queryPath) {
    return queryPath.startsWith('/') ? queryPath : `/${queryPath}`;
  }
  const stripped = url.pathname.replace(/^\/api\/groq/, '');
  return stripped || '/';
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const cleanPath = getSubpath(req);
  const envKey =
    process.env.GROQ_API_KEY?.trim() || process.env.VITE_GROQ_API_KEY?.trim() || '';
  const defaultModel =
    process.env.GROQ_MODEL?.trim() ||
    process.env.VITE_GROQ_MODEL?.trim() ||
    'openai/gpt-oss-120b';

  if (cleanPath === '/status') {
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
            'GROQ_API_KEY is not configured. Add GROQ_API_KEY in Vercel Project Settings -> Environment Variables.',
        },
      }),
    );
    return;
  }

  try {
    const method = (req.method ?? 'GET').toUpperCase();
    const hasBody = method !== 'GET' && method !== 'HEAD';
    const bodyBuffer = hasBody ? await readRawBody(req) : undefined;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${apiKey}`,
    };
    if (typeof req.headers['content-type'] === 'string') {
      headers['Content-Type'] = req.headers['content-type'];
    }

    const upstream = await fetch(`${GROQ_BASE_URL}${cleanPath}`, {
      method,
      headers,
      body: bodyBuffer && bodyBuffer.length > 0 ? new Uint8Array(bodyBuffer) : undefined,
    });

    res.statusCode = upstream.status;
    const contentType = upstream.headers.get('content-type');
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }

    for (const name of FORWARDED_RATE_HEADERS) {
      const value = upstream.headers.get(name);
      if (value) {
        res.setHeader(name, value);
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
      if (!res.writableEnded) res.end();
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
              ? `Groq proxy error: ${error.message}`
              : 'Groq proxy failed to reach api.groq.com.',
        },
      }),
    );
  }
}
