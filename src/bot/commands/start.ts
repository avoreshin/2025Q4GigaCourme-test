import { BotContext } from '../../types';
import { AIAgent } from '../../ai/agent';
import { logger } from '../../utils/logger';

const aiAgent = new AIAgent();

export async function startCommand(ctx: BotContext) {
  try {
    const userName = ctx.from?.first_name;
    
    const greeting = await aiAgent.generateGreeting(userName);
    
    await ctx.reply(
      `${greeting}\n\n` +
      `📱 Доступные команды:\n` +
      `/help — список команд и возможностей\n` +
      `/about — информация о боте\n` +
      `/reset — очистить историю диалога\n\n` +
      `Просто напиши мне что-нибудь, и я постараюсь помочь! 💬`
    );

    logger.info(`User ${ctx.from?.id} started the bot`);
  } catch (error) {
    logger.error('Error in start command:', error);
    await ctx.reply('Произошла ошибка при запуске бота. Попробуйте еще раз.');
  }
}

