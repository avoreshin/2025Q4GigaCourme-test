import OpenAI from 'openai';
import { AIResponse, Message } from '../../types';
import { config } from '../../utils/config';
import { logger } from '../../utils/logger';
import { BaseAIProvider } from './base';

export class OpenAIProvider extends BaseAIProvider {
  private client: OpenAI;
  private model: string;

  constructor() {
    super('OpenAI');
    this.client = new OpenAI({
      apiKey: config.ai.openai.apiKey,
    });
    this.model = config.ai.openai.model;
  }

  async generateResponse(messages: Message[]): Promise<AIResponse> {
    try {
      logger.info(`Sending ${messages.length} messages to OpenAI (${this.model})`);

      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: messages.map(m => ({
          role: m.role,
          content: m.content,
        })),
        temperature: 0.7,
        max_tokens: 1000,
      });

      const content = response.choices[0]?.message?.content || 'Не удалось получить ответ';
      const tokensUsed = response.usage?.total_tokens || 0;

      logger.info(`OpenAI response received, tokens used: ${tokensUsed}`);

      return {
        content,
        model: this.model,
        tokensUsed,
      };
    } catch (error) {
      logger.error('OpenAI API error:', error);
      throw new Error('Ошибка при обращении к AI-модели');
    }
  }

  isConfigured(): boolean {
    return !!config.ai.openai.apiKey;
  }
}

