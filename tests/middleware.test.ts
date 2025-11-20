import { ProfanityFilter } from '../src/utils/profanityFilter';
import { ContextManager } from '../src/services/context';
import { SessionData } from '../src/types';

describe('Profanity Filter', () => {
  let filter: ProfanityFilter;

  beforeEach(() => {
    filter = new ProfanityFilter(['badword', 'spam']);
  });

  test('Should detect profanity', () => {
    const result = filter.check('This contains badword');
    expect(result.isClean).toBe(false);
    expect(result.blockedWords).toContain('badword');
  });

  test('Should pass clean text', () => {
    const result = filter.check('This is clean text');
    expect(result.isClean).toBe(true);
    expect(result.blockedWords).toHaveLength(0);
  });

  test('Should block spam patterns', () => {
    const result = filter.check('Check this link: https://spam.com');
    expect(result.isClean).toBe(false);
  });

  test('Should censor blocked words', () => {
    const result = filter.check('This has badword in it');
    expect(result.filteredText).toContain('*******'); // badword censored
  });

  test('Should add custom words', () => {
    filter.addWords(['custom', 'blocked']);
    const result = filter.check('This has custom word');
    expect(result.isClean).toBe(false);
    expect(result.blockedWords).toContain('custom');
  });
});

describe('Context Manager', () => {
  let contextManager: ContextManager;
  let session: SessionData;

  beforeEach(() => {
    contextManager = new ContextManager(5); // Max 5 messages
    session = {
      userId: 123,
      username: 'testuser',
      firstName: 'Test',
      conversationHistory: [],
      createdAt: new Date(),
      lastActivityAt: new Date(),
      warningCount: 0,
    };
  });

  test('Should add message to history', () => {
    contextManager.addMessage(session, {
      role: 'user',
      content: 'Hello',
      timestamp: new Date(),
    });

    expect(session.conversationHistory).toHaveLength(1);
    expect(session.conversationHistory[0].content).toBe('Hello');
  });

  test('Should limit history length', () => {
    // Add 10 messages (max is 5)
    for (let i = 0; i < 10; i++) {
      contextManager.addMessage(session, {
        role: 'user',
        content: `Message ${i}`,
        timestamp: new Date(),
      });
    }

    // Should keep only last 5
    expect(session.conversationHistory.length).toBeLessThanOrEqual(5);
  });

  test('Should preserve system messages', () => {
    contextManager.addMessage(session, {
      role: 'system',
      content: 'System prompt',
      timestamp: new Date(),
    });

    // Add many user messages
    for (let i = 0; i < 10; i++) {
      contextManager.addMessage(session, {
        role: 'user',
        content: `Message ${i}`,
        timestamp: new Date(),
      });
    }

    // System message should still be there
    const systemMessages = session.conversationHistory.filter(m => m.role === 'system');
    expect(systemMessages.length).toBeGreaterThan(0);
  });

  test('Should clear history', () => {
    contextManager.addMessage(session, {
      role: 'user',
      content: 'Message 1',
      timestamp: new Date(),
    });

    contextManager.clearHistory(session);
    
    const nonSystemMessages = session.conversationHistory.filter(m => m.role !== 'system');
    expect(nonSystemMessages).toHaveLength(0);
  });

  test('Should check if context is empty', () => {
    expect(contextManager.isEmpty(session)).toBe(true);

    contextManager.addMessage(session, {
      role: 'user',
      content: 'Hello',
      timestamp: new Date(),
    });

    expect(contextManager.isEmpty(session)).toBe(false);
  });

  test('Should get message count', () => {
    expect(contextManager.getMessageCount(session)).toBe(0);

    contextManager.addMessage(session, {
      role: 'user',
      content: 'Message 1',
      timestamp: new Date(),
    });

    contextManager.addMessage(session, {
      role: 'assistant',
      content: 'Response 1',
      timestamp: new Date(),
    });

    expect(contextManager.getMessageCount(session)).toBe(2);
  });

  test('Should generate context summary', () => {
    contextManager.addMessage(session, {
      role: 'user',
      content: 'Test message',
      timestamp: new Date(),
    });

    const summary = contextManager.getContextSummary(session);
    expect(summary).toContain('Статистика сессии');
    expect(summary).toContain('Сообщений');
  });
});

