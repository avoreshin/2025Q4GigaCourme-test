import { BotContext } from '../types';
import { ProfanityFilter } from '../utils/profanityFilter';
import { config } from '../utils/config';
import { logger } from '../utils/logger';

const profanityFilter = new ProfanityFilter();

export function contentFilterMiddleware() {
  return async (ctx: BotContext, next: () => Promise<void>) => {
    const text = ctx.message && 'text' in ctx.message ? ctx.message.text : null;

    if (!text) {
      return next();
    }

    // Basic profanity filter (local)
    if (config.filter.enableProfanityFilter) {
      const filterResult = profanityFilter.check(text);

      if (!filterResult.isClean) {
        logger.warn(`Blocked message from user ${ctx.from?.id}: ${filterResult.blockedWords.join(', ')}`);
        
        await ctx.reply(
          '⚠️ Ваше сообщение содержит недопустимый контент.\n' +
          'Пожалуйста, соблюдайте правила общения.'
        );
        return; // Don't pass to next middleware
      }
    }

    // AI moderation is handled in the message handler
    // to avoid blocking the flow here
    await next();
  };
}

