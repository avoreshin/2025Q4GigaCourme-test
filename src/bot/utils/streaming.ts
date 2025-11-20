import { BotContext } from '../../types';
import { config } from '../../utils/config';
import { logger } from '../../utils/logger';

/**
 * Helper function for delay
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Sends a message with streaming effect (text appears gradually)
 */
export async function sendMessageWithStreaming(
  ctx: BotContext,
  text: string,
  delayMs: number = config.streaming.delayMs,
  wordsPerUpdate: number = config.streaming.wordsPerUpdate
): Promise<void> {
  if (!config.streaming.enabled) {
    // Streaming disabled, send message normally
    await ctx.reply(text);
    return;
  }

  try {
    const words = text.split(' ');
    
    if (words.length <= 3) {
      // For very short messages, just send directly
      await ctx.reply(text);
      return;
    }

    let currentMessage = '';
    let messageSent: any = null;

    // Send first word
    currentMessage = words[0];
    messageSent = await ctx.reply(currentMessage);

    // Gradually add remaining words
    for (let i = 1; i < words.length; i++) {
      currentMessage += ' ' + words[i];
      
      // Update message every N words or at the end
      if (i % wordsPerUpdate === 0 || i === words.length - 1) {
        try {
          await ctx.telegram.editMessageText(
            ctx.chat!.id,
            messageSent.message_id,
            undefined,
            currentMessage
          );
          await sleep(delayMs);
        } catch (error) {
          // Ignore edit errors (e.g., message not modified)
          logger.debug('Streaming edit error (ignored):', error);
        }
      }
    }
  } catch (error) {
    logger.error('Error in streaming:', error);
    // Fallback: send message normally
    await ctx.reply(text);
  }
}

/**
 * Shows typing indicator
 */
export async function showTyping(ctx: BotContext): Promise<void> {
  try {
    await ctx.sendChatAction('typing');
  } catch (error) {
    logger.debug('Error showing typing indicator:', error);
  }
}

