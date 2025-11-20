import { BotContext } from '../types';
import { SessionStorage } from '../services/storage';
import { logger } from '../utils/logger';

const storage = new SessionStorage();

// Periodic cleanup of expired sessions
setInterval(() => {
  const cleaned = storage.cleanupExpiredSessions();
  if (cleaned > 0) {
    logger.info(`Cleaned ${cleaned} expired sessions`);
  }
}, 300000); // Every 5 minutes

export function sessionMiddleware() {
  return async (ctx: BotContext, next: () => Promise<void>) => {
    if (ctx.from) {
      ctx.session = storage.getOrCreateSession(
        ctx.from.id,
        ctx.from.username,
        ctx.from.first_name
      );
    }

    await next();

    // Save updated session
    if (ctx.from && ctx.session) {
      storage.updateSession(ctx.from.id, ctx.session);
    }
  };
}

export { storage };

