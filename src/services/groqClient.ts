import type {
  CoachPersona,
  GroqEnvStatus,
  GroqModelInfo,
  GroqRateLimits,
  RoundEvaluation,
  TargetRole,
} from '../types/studio';

export const DEFAULT_CHAT_MODELS: GroqModelInfo[] = [
  {
    id: 'openai/gpt-oss-120b',
    ownedBy: 'OpenAI OSS',
    isRecommended: true,
    note: 'Deep reasoning for architecture, EM bar-raiser & AI Lead coaching',
  },
  {
    id: 'openai/gpt-oss-20b',
    ownedBy: 'OpenAI OSS',
    isRecommended: true,
    note: 'Ultra-fast responses & generous free-tier headroom for rapid drills',
  },
  {
    id: 'meta-llama/llama-4-scout-17b-16e-instruct',
    ownedBy: 'Meta Llama 4',
    isRecommended: true,
    note: 'Fast MoE model you used in your AI Brand Assistant',
  },
  {
    id: 'qwen/qwen3-32b',
    ownedBy: 'Qwen',
    note: 'Structured reasoning and code/system design critique',
  },
  {
    id: 'llama-3.3-70b-versatile',
    ownedBy: 'Meta Llama 3.3',
    note: 'Generalist 70B fallback when active on your account',
  },
];

const AUDIO_MODEL_ID = 'whisper-large-v3-turbo';

function extractRateLimits(headers: Headers): GroqRateLimits {
  return {
    remainingRequests: headers.get('x-ratelimit-remaining-requests') ?? undefined,
    limitRequests: headers.get('x-ratelimit-limit-requests') ?? undefined,
    remainingTokens: headers.get('x-ratelimit-remaining-tokens') ?? undefined,
    limitTokens: headers.get('x-ratelimit-limit-tokens') ?? undefined,
    resetRequests: headers.get('x-ratelimit-reset-requests') ?? undefined,
  };
}

function parseGroqError(status: number, rawText: string, resetHint?: string): string {
  let detail = rawText;
  try {
    const parsed = JSON.parse(rawText);
    if (parsed?.error?.message) {
      detail = String(parsed.error.message);
    }
  } catch {
    // Keep raw response text
  }

  if (status === 401) {
    return detail.includes('GROQ_API_KEY')
      ? detail
      : 'Groq rejected the GROQ_API_KEY from your environment. Check that it starts with "gsk_" and restart Vite after updating .env.local.';
  }
  if (status === 429) {
    const retryText = resetHint ? ` Free-tier window resets in ${resetHint}.` : '';
    return `Groq free-tier rate limit reached.${retryText} Switch to openai/gpt-oss-20b or wait a few seconds.`;
  }
  if (status === 404 || detail.toLowerCase().includes('decommissioned')) {
    return `Selected model is unavailable or deprecated (${detail}). Pick another active model from the model dropdown.`;
  }
  return `Groq API error (${status}): ${detail}`;
}

export async function fetchGroqEnvStatus(): Promise<GroqEnvStatus> {
  const response = await fetch('/api/groq/status');
  if (!response.ok) {
    return { configured: false, source: 'none', defaultModel: DEFAULT_CHAT_MODELS[0].id };
  }
  return (await response.json()) as GroqEnvStatus;
}

export async function fetchAvailableGroqModels(): Promise<{
  models: GroqModelInfo[];
  hasWhisperTurbo: boolean;
}> {
  const response = await fetch('/api/groq/models', { method: 'GET' });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(parseGroqError(response.status, text));
  }

  const payload = (await response.json()) as {
    data?: Array<{
      id: string;
      owned_by?: string;
      context_window?: number;
      active?: boolean;
    }>;
  };

  const rawList = payload.data ?? [];
  const hasWhisperTurbo = rawList.some((m) => m.id === AUDIO_MODEL_ID);
  const curatedNotes = new Map(DEFAULT_CHAT_MODELS.map((m) => [m.id, m]));
  const excludedFragments = ['whisper', 'guard', 'tts', 'safeguard', 'prompt-guard', 'orpheus'];

  const chatModels: GroqModelInfo[] = rawList
    .filter((item) => {
      if (item.active === false) return false;
      const lower = item.id.toLowerCase();
      return !excludedFragments.some((frag) => lower.includes(frag));
    })
    .map((item) => {
      const match = curatedNotes.get(item.id);
      return {
        id: item.id,
        ownedBy: item.owned_by ?? match?.ownedBy ?? 'Groq',
        contextWindow: item.context_window,
        isRecommended: Boolean(match?.isRecommended),
        note: match?.note,
      };
    })
    .sort((a, b) => {
      if (a.isRecommended && !b.isRecommended) return -1;
      if (!a.isRecommended && b.isRecommended) return 1;
      return a.id.localeCompare(b.id);
    });

  return {
    models: chatModels.length > 0 ? chatModels : DEFAULT_CHAT_MODELS,
    hasWhisperTurbo,
  };
}

export interface StreamChatOptions {
  model: string;
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
  onToken: (delta: string) => void;
  onRateLimits?: (limits: GroqRateLimits) => void;
}

export async function streamGroqChat({
  model,
  messages,
  temperature = 0.6,
  maxTokens = 1400,
  signal,
  onToken,
  onRateLimits,
}: StreamChatOptions): Promise<string> {
  const response = await fetch('/api/groq/chat/completions', {
    method: 'POST',
    signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    }),
  });

  if (onRateLimits) {
    onRateLimits(extractRateLimits(response.headers));
  }

  if (!response.ok) {
    const text = await response.text();
    const resetHint =
      response.headers.get('retry-after') ??
      response.headers.get('x-ratelimit-reset-requests') ??
      undefined;
    throw new Error(parseGroqError(response.status, text, resetHint));
  }

  if (!response.body) {
    throw new Error('Groq stream returned an empty response body.');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || !line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') {
        return fullText;
      }
      try {
        const parsed = JSON.parse(data) as {
          choices?: Array<{ delta?: { content?: string } }>;
        };
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          fullText += delta;
          onToken(delta);
        }
      } catch {
        // Ignore partial SSE chunk boundaries
      }
    }
  }

  return fullText;
}

export async function transcribeAudioWithGroq(audioBlob: Blob): Promise<string> {
  const formData = new FormData();
  const extension = audioBlob.type.includes('mp4') ? 'm4a' : 'webm';
  formData.append('file', audioBlob, `rehearsal.${extension}`);
  formData.append('model', AUDIO_MODEL_ID);
  formData.append('language', 'en');
  formData.append(
    'prompt',
    'Engineering Manager, DSA, LRU Cache, Topological Sort, System Design, Azure Service Bus, Payliance ACH, Data Refinery, RAG, MCP, FastMCP, Snowflake, XGBoost, MERN, GraphQL, DataLoader.',
  );

  const response = await fetch('/api/groq/audio/transcriptions', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(parseGroqError(response.status, text));
  }

  const result = (await response.json()) as { text?: string };
  return result.text?.trim() ?? '';
}

function clampScore(value: unknown, fallback = 4): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(1, Math.min(5, Math.round(num * 10) / 10));
}

export async function evaluateRoundWithGroq(params: {
  model: string;
  role: TargetRole;
  persona: CoachPersona;
  topic: string;
  transcript: Array<{ role: 'user' | 'assistant'; content: string }>;
}): Promise<RoundEvaluation> {
  const transcriptText = params.transcript
    .slice(-8)
    .map((m) => `${m.role === 'user' ? 'PRAWAL' : 'INTERVIEWER'}: ${m.content}`)
    .join('\n\n');

  const evaluatorMessages: Array<{ role: 'system' | 'user'; content: string }> = [
    {
      role: 'system',
      content:
        'You are a calibrated, encouraging senior interview evaluator. Return ONLY valid JSON with keys: clarity (1-5), impactMetrics (1-5), senioritySignal (1-5), tradeOffDepth (1-5), calmPacing (1-5), whatLanded (1-2 warm concrete sentences), nextUpgrade (1-2 specific actionable sentences), rewrittenHook (a sharper 2-sentence opening Prawal can reuse next time).',
    },
    {
      role: 'user',
      content: `Target role: ${params.role}\nPersona: ${params.persona}\nTopic: ${params.topic}\n\nConversation:\n${transcriptText}`,
    },
  ];

  const response = await fetch('/api/groq/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: params.model,
      messages: evaluatorMessages,
      temperature: 0.3,
      max_tokens: 550,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(parseGroqError(response.status, text));
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const rawContent = data.choices?.[0]?.message?.content ?? '{}';
  const jsonStart = rawContent.indexOf('{');
  const jsonEnd = rawContent.lastIndexOf('}');
  const parsed = JSON.parse(
    jsonStart >= 0 && jsonEnd > jsonStart ? rawContent.slice(jsonStart, jsonEnd + 1) : rawContent,
  ) as Record<string, unknown>;

  const scores = {
    clarity: clampScore(parsed.clarity, 3.8),
    impactMetrics: clampScore(parsed.impactMetrics, 4),
    senioritySignal: clampScore(parsed.senioritySignal, 3.8),
    tradeOffDepth: clampScore(parsed.tradeOffDepth, 3.7),
    calmPacing: clampScore(parsed.calmPacing, 4),
  };

  const overallScore =
    Math.round(
      ((scores.clarity +
        scores.impactMetrics +
        scores.senioritySignal +
        scores.tradeOffDepth +
        scores.calmPacing) /
        5) *
        10,
    ) / 10;

  return {
    id: `eval-${Date.now()}`,
    createdAt: new Date().toISOString(),
    role: params.role,
    persona: params.persona,
    topic: params.topic,
    scores,
    overallScore,
    whatLanded:
      typeof parsed.whatLanded === 'string' && parsed.whatLanded.trim()
        ? parsed.whatLanded.trim()
        : 'Grounded your answer in concrete ownership and real technical judgment.',
    nextUpgrade:
      typeof parsed.nextUpgrade === 'string' && parsed.nextUpgrade.trim()
        ? parsed.nextUpgrade.trim()
        : 'Lead with your core decision and measurable outcome in the first 20 seconds.',
    rewrittenHook:
      typeof parsed.rewrittenHook === 'string' && parsed.rewrittenHook.trim()
        ? parsed.rewrittenHook.trim()
        : 'At Successive Digital, I led a cross-functional pod through migrating our core ACH settlement workflow onto Azure Service Bus while holding 99.9% uptime across 160K+ daily transactions.',
  };
}
