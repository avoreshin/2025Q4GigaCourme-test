import dotenv from 'dotenv';
import { Config } from '../types';

dotenv.config();

export const config: Config = {
  telegram: {
    token: process.env.TELEGRAM_BOT_TOKEN!,
    webhookUrl: process.env.TELEGRAM_WEBHOOK_URL,
  },
  ai: {
    provider: (process.env.AI_PROVIDER as 'openai' | 'gigachat') || 'openai',
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    },
    gigachat: {
      apiKey: process.env.GIGACHAT_API_KEY,
      scope: process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS',
      model: process.env.GIGACHAT_MODEL || 'GigaChat-2',
    },
  },
  app: {
    env: process.env.NODE_ENV || 'development',
    port: parseInt(process.env.PORT || '3000', 10),
    logLevel: process.env.LOG_LEVEL || 'info',
  },
  rateLimit: {
    maxRequestsPerMinute: parseInt(process.env.MAX_REQUESTS_PER_MINUTE || '10', 10),
    maxContextLength: parseInt(process.env.MAX_CONTEXT_LENGTH || '10', 10),
  },
  filter: {
    enableProfanityFilter: process.env.ENABLE_PROFANITY_FILTER === 'true',
    enableAiModeration: process.env.ENABLE_AI_MODERATION === 'true',
  },
  streaming: {
    enabled: process.env.STREAMING_ENABLED !== 'false',
    delayMs: parseInt(process.env.STREAMING_DELAY_MS || '70', 10),
    wordsPerUpdate: parseInt(process.env.STREAMING_WORDS_PER_UPDATE || '4', 10),
  },
};

/**
 * Validates required environment variables
 */
export function validateConfig(): void {
  const required: Record<string, string | undefined> = {
    'TELEGRAM_BOT_TOKEN': config.telegram.token,
  };

  // Validate AI provider configuration
  if (config.ai.provider === 'openai') {
    required['OPENAI_API_KEY'] = config.ai.openai.apiKey;
  } else if (config.ai.provider === 'gigachat') {
    required['GIGACHAT_API_KEY'] = config.ai.gigachat.apiKey;
  }

  const missing = Object.entries(required)
    .filter(([_, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // Validate provider value
  if (!['openai', 'gigachat'].includes(config.ai.provider)) {
    throw new Error(`Invalid AI_PROVIDER: ${config.ai.provider}. Must be 'openai' or 'gigachat'`);
  }
}

