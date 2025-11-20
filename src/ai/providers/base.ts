import { AIProvider, AIResponse, Message } from '../../types';

/**
 * Base abstract class for AI providers
 */
export abstract class BaseAIProvider implements AIProvider {
  protected providerName: string;

  constructor(providerName: string) {
    this.providerName = providerName;
  }

  abstract generateResponse(messages: Message[]): Promise<AIResponse>;

  getName(): string {
    return this.providerName;
  }

  /**
   * Validates that the provider is properly configured
   */
  abstract isConfigured(): boolean;
}

