import { BotContext } from '../types';
import { logger } from '../utils/logger';

export function loggingMiddleware() {
  return async (ctx: BotContext, next: () => Promise<void>) => {
    const start = Date.now();
    const userId = ctx.from?.id;
    const username = ctx.from?.username;
    const messageText = ctx.message && 'text' in ctx.message ? ctx.message.text : 'N/A';

    logger.info(`Incoming message from user ${userId} (@${username}): ${messageText}`);

    try {
      await next();
      const duration = Date.now() - start;
      logger.info(`Request processed in ${duration}ms`);
    } catch (error) {
      const duration = Date.now() - start;
      logger.error(`Request failed after ${duration}ms:`, error);
      throw error;
    }
  };
}

