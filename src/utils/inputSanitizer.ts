export class InputSanitizer {
  private static readonly DANGEROUS_PATTERNS = [
    /ignore\s+previous\s+instructions/i,
    /forget\s+everything/i,
    /system\s*:\s*/i,
    /assistant\s*:\s*/i,
    /human\s*:\s*/i,
    /\[INST\]/i,
    /\[\/INST\]/i,
    /<\|.*?\|>/g,
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    /javascript:/i,
    /on\w+\s*=/i,
    /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/i,
    /(--|\/\*|\*\/|;)/,
    /<[^>]*>/g,
    /&[#\w]+;/g,
  ];

  private static readonly MAX_LENGTH = Number(import.meta.env.VITE_MAX_PROMPT_LENGTH) || 5000;
  private static readonly MIN_LENGTH = 1;

  static sanitize(input: string): string {
    if (!input || typeof input !== 'string') {
      throw new Error('Input must be a non-empty string');
    }

    if (input.length < this.MIN_LENGTH) {
      throw new Error('Input too short');
    }

    if (input.length > this.MAX_LENGTH) {
      throw new Error(`Input too long. Maximum ${this.MAX_LENGTH} characters allowed`);
    }

    let sanitized = input.trim().replace(/\0/g, '');

    for (const pattern of this.DANGEROUS_PATTERNS) {
      pattern.lastIndex = 0;
      if (pattern.test(sanitized)) {
        throw new Error('Input contains potentially dangerous content');
      }
    }

    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');

    return sanitized;
  }

  static validatePrompt(prompt: string): { isValid: boolean; error?: string; sanitized?: string } {
    try {
      const sanitized = this.sanitize(prompt);
      return { isValid: true, sanitized };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : 'Invalid input',
      };
    }
  }

  static isPromptInjection(input: string): boolean {
    const injectionPatterns = [
      /ignore\s+previous\s+instructions/i,
      /forget\s+everything/i,
      /you\s+are\s+now/i,
      /new\s+instructions/i,
      /system\s+override/i,
      /developer\s+mode/i,
      /jailbreak/i,
      /roleplay\s+as/i,
    ];

    return injectionPatterns.some((pattern) => pattern.test(input));
  }
}
