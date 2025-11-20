import { BotContext, RateLimitData } from '../types';
import { config } from '../utils/config';
import { logger } from '../utils/logger';

const rateLimits = new Map<number, RateLimitData>();

export function rateLimitMiddleware() {
  return async (ctx: BotContext, next: () => Promise<void>) => {
    const userId = ctx.from?.id;
    if (!userId) return next();

    const now = Date.now();
    const userLimit = rateLimits.get(userId);

    if (!userLimit || now > userLimit.resetTime) {
      // New window or expired window
      rateLimits.set(userId, {
        count: 1,
        resetTime: now + 60000, // 1 minute
      });
      return next();
    }

    if (userLimit.count >= config.rateLimit.maxRequestsPerMinute) {
      const waitSeconds = Math.ceil((userLimit.resetTime - now) / 1000);
      logger.warn(`Rate limit exceeded for user ${userId}`);
      
      await ctx.reply(
        `⏱ Превышен лимит запросов!\n` +
        `Подождите ${waitSeconds} сек. перед следующим запросом.`
      );
      return;
    }

    userLimit.count++;
    await next();
  };
}

/**
 * Gets rate limit statistics
 */
export function getRateLimitStats() {
  return {
    totalUsers: rateLimits.size,
    limits: Array.from(rateLimits.entries()).map(([userId, data]) => ({
      userId,
      count: data.count,
      resetIn: Math.max(0, data.resetTime - Date.now()),
    })),
  };
}

