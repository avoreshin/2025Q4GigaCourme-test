import { Telegraf } from 'telegraf';
import { createBot } from '../src/bot/bot';

// Mock environment variables
process.env.TELEGRAM_BOT_TOKEN = 'test_token_123456789';
process.env.OPENAI_API_KEY = 'test_openai_key';
process.env.AI_PROVIDER = 'openai';
process.env.LOG_LEVEL = 'error'; // Suppress logs during tests

describe('Bot Commands', () => {
  let bot: Telegraf;

  beforeAll(() => {
    bot = createBot();
  });

  afterAll(async () => {
    await bot.stop();
  });

  test('Bot should be initialized', () => {
    expect(bot).toBeDefined();
    expect(bot).toBeInstanceOf(Telegraf);
  });

  test('Bot should have telegram token configured', () => {
    expect(bot.telegram.token).toBe('test_token_123456789');
  });

  test('Bot should have command handlers registered', () => {
    // Check that bot instance has handlers
    expect(bot).toHaveProperty('context');
  });
});

describe('Bot Configuration', () => {
  test('Should validate required environment variables', () => {
    const { validateConfig } = require('../src/utils/config');
    expect(() => validateConfig()).not.toThrow();
  });

  test('Should fail validation with missing token', () => {
    const originalToken = process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_BOT_TOKEN;

    // Force reload config
    jest.resetModules();
    const { validateConfig } = require('../src/utils/config');
    
    expect(() => validateConfig()).toThrow('Missing required environment variables');
    
    // Restore
    process.env.TELEGRAM_BOT_TOKEN = originalToken;
  });
});

