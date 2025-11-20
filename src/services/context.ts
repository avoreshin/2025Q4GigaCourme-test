import { Message, SessionData } from '../types';
import { config } from '../utils/config';

export class ContextManager {
  private readonly maxContextLength: number;

  constructor(maxLength: number = config.rateLimit.maxContextLength) {
    this.maxContextLength = maxLength;
  }

  /**
   * Adds a message to the conversation history with length limiting
   */
  addMessage(session: SessionData, message: Message): void {
    session.conversationHistory.push(message);
    
    // Limit history length (keep last N messages)
    if (session.conversationHistory.length > this.maxContextLength) {
      // Always preserve system messages
      const systemMessages = session.conversationHistory.filter(m => m.role === 'system');
      const recentMessages = session.conversationHistory
        .filter(m => m.role !== 'system')
        .slice(-this.maxContextLength);
      
      session.conversationHistory = [...systemMessages, ...recentMessages];
    }

    session.lastActivityAt = new Date();
  }

  /**
   * Clears conversation history
   */
  clearHistory(session: SessionData): void {
    const systemMessages = session.conversationHistory.filter(m => m.role === 'system');
    session.conversationHistory = systemMessages;
    session.lastActivityAt = new Date();
  }

  /**
   * Gets formatted history for AI
   */
  getFormattedHistory(session: SessionData): Message[] {
    return session.conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.content,
      timestamp: msg.timestamp,
    }));
  }

  /**
   * Creates a summary of the session for the user
   */
  getContextSummary(session: SessionData): string {
    const messageCount = session.conversationHistory.filter(m => m.role !== 'system').length;
    const duration = Date.now() - session.createdAt.getTime();
    const minutes = Math.floor(duration / 60000);
    
    return `📊 Статистика сессии:\n` +
           `• Сообщений: ${messageCount}\n` +
           `• Длительность: ${minutes} мин\n` +
           `• Начало: ${session.createdAt.toLocaleString('ru-RU')}`;
  }

  /**
   * Gets the number of messages in history (excluding system)
   */
  getMessageCount(session: SessionData): number {
    return session.conversationHistory.filter(m => m.role !== 'system').length;
  }

  /**
   * Checks if context is empty
   */
  isEmpty(session: SessionData): boolean {
    return session.conversationHistory.filter(m => m.role !== 'system').length === 0;
  }
}

