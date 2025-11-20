import { BotContext } from '../../types';
import { ContextManager } from '../../services/context';
import { logger } from '../../utils/logger';

const contextManager = new ContextManager();

export async function resetCommand(ctx: BotContext) {
  try {
    const oldMessages = ctx.session.conversationHistory.filter(m => m.role !== 'system').length;
    
    contextManager.clearHistory(ctx.session);
    
    // Reset warning count
    ctx.session.warningCount = 0;
    
    await ctx.reply(
      `🔄 История диалога очищена!\n\n` +
      `Удалено сообщений: ${oldMessages}\n` +
      `Теперь можешь начать новую беседу с чистого листа. 📝\n\n` +
      `Чем могу помочь?`
    );

    logger.info(`User ${ctx.from?.id} reset conversation history`);
  } catch (error) {
    logger.error('Error in reset command:', error);
    await ctx.reply('Произошла ошибка при очистке истории.');
  }
}

