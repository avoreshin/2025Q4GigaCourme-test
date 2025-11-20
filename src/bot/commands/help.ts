import { BotContext } from '../../types';
import { config } from '../../utils/config';

export async function helpCommand(ctx: BotContext) {
  const maxContext = config.rateLimit.maxContextLength;
  const maxRequests = config.rateLimit.maxRequestsPerMinute;
  
  await ctx.reply(
    `🤖 **Помощь по использованию бота**\n\n` +
    `**Основные команды:**\n` +
    `/start — начать работу с ботом\n` +
    `/help — показать это сообщение\n` +
    `/about — информация о боте и технологиях\n` +
    `/reset — очистить историю диалога\n\n` +
    `**Как использовать:**\n` +
    `1️⃣ Просто напиши мне любой вопрос или запрос\n` +
    `2️⃣ Я запомню контекст нашего разговора\n` +
    `3️⃣ Используй /reset если хочешь начать новую тему\n\n` +
    `**Возможности:**\n` +
    `✅ AI-модерация контента\n` +
    `✅ Плавный вывод ответов\n` +
    `✅ Контекстные диалоги\n` +
    `✅ Фильтрация нецензурной лексики\n\n` +
    `**Ограничения:**\n` +
    `• Максимум ${maxContext} сообщений в контексте\n` +
    `• Максимум ${maxRequests} запросов в минуту\n` +
    `• Фильтрация недопустимого контента\n\n` +
    `Если что-то не работает, используй /reset и попробуй снова! 🔄`,
    { parse_mode: 'Markdown' }
  );
}

