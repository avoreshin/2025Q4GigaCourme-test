import axios from 'axios';
import * as https from 'https';
import { AIResponse, Message } from '../../types';
import { config } from '../../utils/config';
import { logger } from '../../utils/logger';
import { BaseAIProvider } from './base';

// HTTPS агент для игнорирования самоподписанных сертификатов GigaChat
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

interface GigaChatAuthResponse {
  access_token: string;
  expires_at: number;
}

interface GigaChatMessage {
  role: string;
  content: string;
}

interface GigaChatResponse {
  choices: Array<{
    message: {
      content: string;
      role: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model: string;
}

export class GigaChatProvider extends BaseAIProvider {
  private accessToken?: string;
  private tokenExpiresAt?: number;
  private readonly apiKey: string;
  private readonly scope: string;
  private readonly model: string;

  constructor() {
    super('GigaChat');
    this.apiKey = config.ai.gigachat.apiKey || '';
    this.scope = config.ai.gigachat.scope;
    this.model = config.ai.gigachat.model;
  }

  /**
   * Gets access token (with caching)
   */
  private async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiresAt && Date.now() < this.tokenExpiresAt) {
      return this.accessToken;
    }

    try {
      logger.info('Requesting new GigaChat access token');
      
      const response = await axios.post<GigaChatAuthResponse>(
        'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
        {
          scope: this.scope,
        },
        {
          headers: {
            'Authorization': `Basic ${this.apiKey}`,
            'RqUID': this.generateRqUID(),
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          httpsAgent,
        }
      );

      this.accessToken = response.data.access_token;
      this.tokenExpiresAt = response.data.expires_at;

      logger.info('GigaChat access token obtained');
      return this.accessToken;
    } catch (error) {
      logger.error('Failed to get GigaChat access token:', error);
      throw new Error('Не удалось авторизоваться в GigaChat');
    }
  }

  /**
   * Generates unique request ID
   */
  private generateRqUID(): string {
    return `${Date.now()}-${Math.random().toString(36).substring(7)}`;
  }

  async generateResponse(messages: Message[]): Promise<AIResponse> {
    try {
      const token = await this.getAccessToken();
      
      logger.info(`Sending ${messages.length} messages to GigaChat (${this.model})`);

      const gigachatMessages: GigaChatMessage[] = messages.map(m => ({
        role: m.role,
        content: m.content,
      }));

      const response = await axios.post<GigaChatResponse>(
        'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
        {
          model: this.model,
          messages: gigachatMessages,
          temperature: 0.7,
          max_tokens: 1000,
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          httpsAgent,
        }
      );

      const content = response.data.choices[0]?.message?.content || 'Не удалось получить ответ';
      const tokensUsed = response.data.usage?.total_tokens || 0;

      logger.info(`GigaChat response received, tokens used: ${tokensUsed}`);

      return {
        content,
        model: this.model,
        tokensUsed,
      };
    } catch (error) {
      logger.error('GigaChat API error:', error);
      throw new Error('Ошибка при обращении к GigaChat');
    }
  }

  isConfigured(): boolean {
    return !!this.apiKey;
  }
}

