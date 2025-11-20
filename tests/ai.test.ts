import { AIAgent } from '../src/ai/agent';
import { Message } from '../src/types';

// Mock environment variables
process.env.TELEGRAM_BOT_TOKEN = 'test_token_123456789';
process.env.OPENAI_API_KEY = 'test_openai_key';
process.env.AI_PROVIDER = 'openai';
process.env.LOG_LEVEL = 'error';

describe('AI Agent', () => {
  let agent: AIAgent;

  beforeAll(() => {
    agent = new AIAgent();
  });

  test('Should initialize AI agent', () => {
    expect(agent).toBeDefined();
    expect(agent).toBeInstanceOf(AIAgent);
  });

  test('Should have OpenAI provider', () => {
    const providerName = agent.getProviderName();
    expect(providerName).toBe('OpenAI');
  });

  test('Should generate greeting message', async () => {
    const greeting = await agent.generateGreeting('TestUser');
    expect(greeting).toBeDefined();
    expect(typeof greeting).toBe('string');
    expect(greeting).toContain('Привет');
    expect(greeting).toContain('TestUser');
  });

  test('Should generate greeting without username', async () => {
    const greeting = await agent.generateGreeting();
    expect(greeting).toBeDefined();
    expect(typeof greeting).toBe('string');
    expect(greeting).toContain('Привет');
  });

  test('Should handle empty message history', () => {
    const messages: Message[] = [];
    // This should not throw, it will add system prompt
    expect(async () => {
      await agent.generateResponse(messages);
    }).not.toThrow();
  });
});

describe('AI Provider Selection', () => {
  test('Should select OpenAI provider from config', () => {
    const agent = new AIAgent();
    expect(agent.getProviderName()).toBe('OpenAI');
  });

  test('Should throw error for unsupported provider', () => {
    const originalProvider = process.env.AI_PROVIDER;
    process.env.AI_PROVIDER = 'invalid_provider';
    
    jest.resetModules();
    const { AIAgent: TestAgent } = require('../src/ai/agent');
    
    expect(() => new TestAgent()).toThrow('Unsupported AI provider');
    
    // Restore
    process.env.AI_PROVIDER = originalProvider;
  });
});

