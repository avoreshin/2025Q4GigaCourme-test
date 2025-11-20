import { BotContext } from '../../types';
import { logger } from '../../utils/logger';

export async function errorHandler(err: unknown, ctx: BotContext) {
  const error = err instanceof Error ? err : new Error(String(err));
  logger.error('Unhandled error in bot:', {
    error: error.message,
    stack: error.stack,
    userId: ctx.from?.id,
    username: ctx.from?.username,
    updateType: ctx.updateType,
  });

  try {
    await ctx.reply(
      '❌ Произошла непредвиденная ошибка.\n\n' +
      'Наша команда уже уведомлена и работает над исправлением.\n' +
      'Пожалуйста, попробуйте позже или используйте /reset.'
    );
  } catch (replyError) {
    logger.error('Failed to send error message to user:', replyError);
  }
}

