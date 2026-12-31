interface GroqResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface LLMResult {
  response: string;
  source: 'groq' | 'fallback';
  model?: string;
  error?: string;
}

const DEFAULT_GROQ_MODEL = import.meta.env.VITE_GROQ_MODEL || 'llama-3.3-70b-versatile';

export async function callGroq(prompt: string): Promise<LLMResult> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;

  if (!apiKey || apiKey === 'your_groq_api_key_here') {
    return {
      response: `Simulated LLM reply for: "${prompt}"`,
      source: 'fallback',
      model: 'local-fallback',
      error: 'API key not configured',
    };
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: DEFAULT_GROQ_MODEL,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 1000,
        temperature: 0.7,
        top_p: 1,
        stream: false,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        `Groq API error: ${response.status} - ${errorData.error?.message || response.statusText}`
      );
    }

    const data: GroqResponse = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response content from Groq API');
    }

    return {
      response: content.trim(),
      source: 'groq',
      model: data.model,
    };
  } catch (error) {
    console.error('Groq API call failed:', error);
    return {
      response: `Simulated LLM reply for: "${prompt}"`,
      source: 'fallback',
      model: 'local-fallback',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export function isGroqConfigured(): boolean {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  return Boolean(apiKey && apiKey.trim() !== '' && apiKey !== 'your_groq_api_key_here');
}

export function getGroqModelName(): string {
  return DEFAULT_GROQ_MODEL;
}
