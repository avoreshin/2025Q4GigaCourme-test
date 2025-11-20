import { AIProvider, Message } from '../types';
import { OpenAIProvider } from './providers/openai';
import { GigaChatProvider } from './providers/gigachat';
import { SYSTEM_PROMPTS } from './prompts';
import { config } from '../utils/config';
import { logger } from '../utils/logger';

export class AIAgent {
  private provider: AIProvider;

  constructor() {
    // Select provider based on configuration
    switch (config.ai.provider) {
      case 'openai':
        this.provider = new OpenAIProvider();
        break;
      case 'gigachat':
        this.provider = new GigaChatProvider();
        break;
      default:
        throw new Error(`Unsupported AI provider: ${config.ai.provider}`);
    }

    logger.info(`AI Agent initialized with provider: ${this.provider.getName()}`);
  }

  /**
   * Generates a response based on message history
   */
  async generateResponse(
    messages: Message[],
    userName?: string
  ): Promise<string> {
    // Add system prompt if not present
    const hasSystemPrompt = messages.some(m => m.role === 'system');
    
    const fullMessages: Message[] = hasSystemPrompt
      ? messages
      : [
          {
            role: 'system',
            content: SYSTEM_PROMPTS.withContext(userName),
            timestamp: new Date(),
          },
          ...messages,
        ];

    const response = await this.provider.generateResponse(fullMessages);
    return response.content;
  }

  /**
   * Generates a greeting message
   */
  async generateGreeting(userName?: string): Promise<string> {
    const greeting = userName 
      ? `Привет, ${userName}! 👋` 
      : 'Привет! 👋';

    return `${greeting}\n\nЯ — AI-ассистент, готовый помочь тебе с любыми вопросами. Чем могу быть полезен?`;
  }

  /**
   * Gets the current provider name
   */
  getProviderName(): string {
    return this.provider.getName();
  }

  /**
   * Gets the current provider
   */
  getProvider(): AIProvider {
    return this.provider;
  }
}

