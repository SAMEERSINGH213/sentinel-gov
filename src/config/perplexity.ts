export const perplexityConfig = {
  apiKey: import.meta.env.VITE_PERPLEXITY_API_KEY || '',
  model: import.meta.env.VITE_PERPLEXITY_MODEL || 'sonar',
  apiUrl: import.meta.env.VITE_PERPLEXITY_API_URL || 'https://api.perplexity.ai/chat/completions',
  maxTokens: 1000,
  temperature: 0.1,
  timeout: 30000,
};

export const isPerplexityConfigured = (): boolean => {
  return Boolean(perplexityConfig.apiKey && perplexityConfig.apiKey.trim() !== '');
};
