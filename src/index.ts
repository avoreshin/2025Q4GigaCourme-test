import { createBot } from './bot/bot';
import { config, validateConfig } from './utils/config';
import { logger } from './utils/logger';

async function main() {
  try {
    // Validate configuration
    validateConfig();
    logger.info('Configuration validated');
    logger.info(`AI Provider: ${config.ai.provider}`);
    logger.info(`Streaming: ${config.streaming.enabled ? 'enabled' : 'disabled'}`);
    logger.info(`AI Moderation: ${config.filter.enableAiModeration ? 'enabled' : 'disabled'}`);

    // Create bot
    const bot = createBot();

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`Received ${signal}, shutting down gracefully...`);
      await bot.stop(signal);
      process.exit(0);
    };

    process.once('SIGINT', () => shutdown('SIGINT'));
    process.once('SIGTERM', () => shutdown('SIGTERM'));

    // Launch bot
    // Always use polling unless webhook is explicitly configured
    if (config.telegram.webhookUrl && config.app.env === 'production') {
      // Production: webhook mode (only if URL is set)
      try {
        await bot.launch({
          webhook: {
            domain: config.telegram.webhookUrl,
            port: config.app.port,
          },
        });
        logger.info(`Bot started in webhook mode on port ${config.app.port}`);
      } catch (error) {
        logger.warn('Webhook failed, falling back to polling');
        await bot.launch();
        logger.info('Bot started in polling mode (fallback)');
      }
    } else {
      // Development: long polling mode (default)
      await bot.launch();
      logger.info('Bot started in polling mode');
    }

    logger.info('✅ Telegram AI bot is running!');
  } catch (error) {
    logger.error('Failed to start bot:', error);
    process.exit(1);
  }
}

main();

