import { Telegraf } from 'telegraf';
import { BotContext } from '../types';
import { config } from '../utils/config';
import { logger } from '../utils/logger';

// Middleware
import { loggingMiddleware } from '../middleware/logger';
import { contentFilterMiddleware } from '../middleware/filter';
import { sessionMiddleware } from '../middleware/session';
import { rateLimitMiddleware } from '../middleware/rateLimit';

// Commands
import { startCommand } from './commands/start';
import { helpCommand } from './commands/help';
import { aboutCommand } from './commands/about';
import { resetCommand } from './commands/reset';

// Handlers
import { messageHandler } from './handlers/message';
import { errorHandler } from './handlers/error';

export function createBot(): Telegraf<BotContext> {
  const bot = new Telegraf<BotContext>(config.telegram.token);

  // Register middleware (order matters!)
  bot.use(loggingMiddleware());
  bot.use(sessionMiddleware());
  bot.use(rateLimitMiddleware());
  bot.use(contentFilterMiddleware());

  // Register commands
  bot.command('start', startCommand);
  bot.command('help', helpCommand);
  bot.command('about', aboutCommand);
  bot.command('reset', resetCommand);

  // Text message handler
  bot.on('text', messageHandler);

  // Error handler
  bot.catch(errorHandler);

  logger.info('Bot initialized successfully');

  return bot;
}

