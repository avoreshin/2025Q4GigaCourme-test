import { BotContext } from '../../types';
import { AIAgent } from '../../ai/agent';

const aiAgent = new AIAgent();

export async function aboutCommand(ctx: BotContext) {
  const providerName = aiAgent.getProviderName();
  
  await ctx.reply(
    `ℹ️ **О боте**\n\n` +
    `Это production-ready Telegram-бот с интеграцией AI-агента.\n\n` +
    `**Технологии:**\n` +
    `🔹 Node.js + TypeScript\n` +
    `🔹 Telegraf (Telegram Bot API)\n` +
    `🔹 ${providerName} API\n` +
    `🔹 Winston (логирование)\n` +
    `🔹 Jest (тестирование)\n\n` +
    `**Возможности:**\n` +
    `✅ Контекстные диалоги с AI\n` +
    `✅ AI-модерация контента в реальном времени\n` +
    `✅ Потоковый вывод текста (streaming)\n` +
    `✅ Универсальный AI-провайдер (OpenAI/GigaChat)\n` +
    `✅ Фильтрация нецензурного контента\n` +
    `✅ Управление историей сообщений\n` +
    `✅ Rate limiting и защита от спама\n` +
    `✅ Подробное логирование\n` +
    `✅ Обработка ошибок\n\n` +
    `**Разработчик:** AI Assistant\n` +
    `**Версия:** 1.0.0\n` +
    `**Текущий AI провайдер:** ${providerName}`,
    { parse_mode: 'Markdown' }
  );
}

