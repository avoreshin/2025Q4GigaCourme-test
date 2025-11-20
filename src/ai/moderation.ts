import OpenAI from 'openai';
import axios from 'axios';
import * as https from 'https';
import { ModerationResult } from '../types';
import { config } from '../utils/config';
import { logger } from '../utils/logger';

// HTTPS агент для игнорирования самоподписанных сертификатов GigaChat
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

export class AIModerator {
  private client: OpenAI | null = null;
  private readonly enabled: boolean;
  private readonly provider: 'openai' | 'gigachat';
  private gigachatToken?: string;
  private tokenExpiresAt?: number;

  constructor() {
    this.enabled = config.filter.enableAiModeration;
    this.provider = config.ai.provider;
    
    if (this.enabled && this.provider === 'openai' && config.ai.openai.apiKey) {
      this.client = new OpenAI({
        apiKey: config.ai.openai.apiKey,
      });
    }
  }

  /**
   * Gets GigaChat access token (with caching)
   */
  private async getGigaChatToken(): Promise<string> {
    if (this.gigachatToken && this.tokenExpiresAt && Date.now() < this.tokenExpiresAt) {
      return this.gigachatToken;
    }

    const apiKey = config.ai.gigachat.apiKey;
    if (!apiKey) {
      throw new Error('GigaChat API key is not configured');
    }

    try {
      const response = await axios.post(
        'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
        { scope: config.ai.gigachat.scope },
        {
          headers: {
            'Authorization': `Basic ${apiKey}`,
            'RqUID': `${Date.now()}-${Math.random().toString(36).substring(7)}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          httpsAgent,
        }
      );

      this.gigachatToken = response.data.access_token;
      this.tokenExpiresAt = response.data.expires_at;
      
      if (!this.gigachatToken) {
        throw new Error('Failed to obtain GigaChat access token');
      }
      
      return this.gigachatToken;
    } catch (error) {
      logger.error('Failed to get GigaChat token for moderation:', error);
      throw error;
    }
  }

  /**
   * Check message with GigaChat
   */
  private async checkWithGigaChat(message: string): Promise<ModerationResult> {
    try {
      const token = await this.getGigaChatToken();

      const response = await axios.post(
        'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
        {
          model: config.ai.gigachat.model,
          messages: [
            {
              role: 'system',
              content: `Ты - модератор контента. Твоя задача:
1. Проверить сообщение на наличие нецензурной лексики, оскорблений, грубых выражений
2. Если есть нецензурная лексика - вернуть JSON: {"hasProfanity": true, "cleaned": "перефразированное сообщение", "warning": "краткое предупреждение"}
3. Если нецензурной лексики нет - вернуть JSON: {"hasProfanity": false, "original": "исходное сообщение"}

Перефразируй сохраняя смысл, но используя культурную речь. Будь вежлив в предупреждениях.
Отвечай ТОЛЬКО в формате JSON, без дополнительного текста.`
            },
            {
              role: 'user',
              content: message
            }
          ],
          temperature: 0.3,
          max_tokens: 300,
        },
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          httpsAgent,
        }
      );

      const result = response.data.choices[0]?.message?.content;
      if (!result) {
        return { hasProfanity: false, original: message };
      }

      const parsed = JSON.parse(result) as ModerationResult;
      return parsed;
    } catch (error) {
      logger.error('GigaChat moderation error:', error);
      return { hasProfanity: false, original: message };
    }
  }

  /**
   * Checks message for profanity using AI and rephrases if needed
   */
  async checkAndClean(message: string): Promise<ModerationResult> {
    if (!this.enabled) {
      return { hasProfanity: false, original: message };
    }

    try {
      let result: ModerationResult;

      if (this.provider === 'gigachat') {
        result = await this.checkWithGigaChat(message);
      } else if (this.client) {
        // OpenAI moderation
        const response = await this.client.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `Ты - модератор контента. Твоя задача:
1. Проверить сообщение на наличие нецензурной лексики, оскорблений, грубых выражений
2. Если есть нецензурная лексика - вернуть JSON: {"hasProfanity": true, "cleaned": "перефразированное сообщение", "warning": "краткое предупреждение"}
3. Если нецензурной лексики нет - вернуть JSON: {"hasProfanity": false, "original": "исходное сообщение"}

Перефразируй сохраняя смысл, но используя культурную речь. Будь вежлив в предупреждениях.
Отвечай ТОЛЬКО в формате JSON, без дополнительного текста.`
            },
            {
              role: 'user',
              content: message
            }
          ],
          temperature: 0.3,
          max_tokens: 300,
        });

        const responseText = response.choices[0]?.message?.content;
        if (!responseText) {
          return { hasProfanity: false, original: message };
        }

        result = JSON.parse(responseText) as ModerationResult;
      } else {
        return { hasProfanity: false, original: message };
      }

      logger.info(`AI moderation result: ${result.hasProfanity ? 'blocked' : 'passed'}`);
      return result;
    } catch (error) {
      logger.error('AI moderation error:', error);
      // Fallback: pass message through
      return { hasProfanity: false, original: message };
    }
  }

  /**
   * Checks if AI moderation is enabled
   */
  isEnabled(): boolean {
    return this.enabled && (this.client !== null || this.provider === 'gigachat');
  }
}

