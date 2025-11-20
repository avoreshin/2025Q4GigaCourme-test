import { Context } from 'telegraf';

/**
 * Extended Telegram bot context with session data
 */
export interface BotContext extends Context {
  session: SessionData;
}

/**
 * User session data
 */
export interface SessionData {
  userId: number;
  username?: string;
  firstName?: string;
  conversationHistory: Message[];
  createdAt: Date;
  lastActivityAt: Date;
  warningCount: number;
}

/**
 * Message in conversation history
 */
export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

/**
 * AI provider response
 */
export interface AIResponse {
  content: string;
  model: string;
  tokensUsed: number;
}

/**
 * AI Provider interface
 */
export interface AIProvider {
  generateResponse(messages: Message[]): Promise<AIResponse>;
  getName(): string;
}

/**
 * Content filter result
 */
export interface FilterResult {
  isClean: boolean;
  blockedWords: string[];
  filteredText: string;
}

/**
 * AI moderation result
 */
export interface ModerationResult {
  hasProfanity: boolean;
  cleaned?: string;
  warning?: string;
  original?: string;
}

/**
 * Streaming configuration
 */
export interface StreamingConfig {
  enabled: boolean;
  delayMs: number;
  wordsPerUpdate: number;
}

/**
 * Rate limit data
 */
export interface RateLimitData {
  count: number;
  resetTime: number;
}

/**
 * Application configuration
 */
export interface Config {
  telegram: {
    token: string;
    webhookUrl?: string;
  };
  ai: {
    provider: 'openai' | 'gigachat';
    openai: {
      apiKey: string;
      model: string;
    };
    gigachat: {
      apiKey?: string;
      scope: string;
      model: string;
    };
  };
  app: {
    env: string;
    port: number;
    logLevel: string;
  };
  rateLimit: {
    maxRequestsPerMinute: number;
    maxContextLength: number;
  };
  filter: {
    enableProfanityFilter: boolean;
    enableAiModeration: boolean;
  };
  streaming: StreamingConfig;
}

