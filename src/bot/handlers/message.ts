import { BotContext } from '../../types';
import { AIAgent } from '../../ai/agent';
import { AIModerator } from '../../ai/moderation';
import { ContextManager } from '../../services/context';
import { logger } from '../../utils/logger';
import { config } from '../../utils/config';
import { sendMessageWithStreaming, showTyping } from '../utils/streaming';

const aiAgent = new AIAgent();
const aiModerator = new AIModerator();
const contextManager = new ContextManager();

export async function messageHandler(ctx: BotContext) {
  if (!ctx.message || !('text' in ctx.message)) {
    return;
  }

  const userMessage = ctx.message.text;
  const userName = ctx.from?.first_name;
  const userId = ctx.from?.id;

  try {
    // Show typing indicator
    await showTyping(ctx);

    // AI Moderation check
    let messageToProcess = userMessage;
    
    if (config.filter.enableAiModeration && aiModerator.isEnabled()) {
      const moderationResult = await aiModerator.checkAndClean(userMessage);

      if (moderationResult.hasProfanity) {
        // Increment warning count
        ctx.session.warningCount = (ctx.session.warningCount || 0) + 1;
        
        // Show warning with rephrased message
        await ctx.reply(
          `⚠️ ${moderationResult.warning}\n\n` +
          `📝 Я перефразировал ваш вопрос:\n"${moderationResult.cleaned}"\n\n` +
          `Давайте общаться культурно! 😊\n\n` +
          `(Предупреждение ${ctx.session.warningCount}/3)`
        );
        
        messageToProcess = moderationResult.cleaned!;
        
        // Show typing again after warning
        await showTyping(ctx);
        
        logger.warn(`Profanity detected from user ${userId}, rephrased`);
      }
    }

    // Add user message to context
    contextManager.addMessage(ctx.session, {
      role: 'user',
      content: messageToProcess,
      timestamp: new Date(),
    });

    // Get AI response
    const history = contextManager.getFormattedHistory(ctx.session);
    const aiResponse = await aiAgent.generateResponse(history, userName);

    // Add AI response to context
    contextManager.addMessage(ctx.session, {
      role: 'assistant',
      content: aiResponse,
      timestamp: new Date(),
    });

    // Send response with streaming effect
    await sendMessageWithStreaming(ctx, aiResponse);

    logger.info(`Response sent to user ${userId}`);
  } catch (error) {
    logger.error('Error in message handler:', error);
    
    await ctx.reply(
      '😔 Извините, произошла ошибка при обработке вашего сообщения.\n\n' +
      'Попробуйте:\n' +
      '• Переформулировать вопрос\n' +
      '• Использовать /reset для очистки контекста\n' +
      '• Подождать немного и повторить запрос'
    );
  }
}

