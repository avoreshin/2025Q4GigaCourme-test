#!/usr/bin/env ts-node

/**
 * Тестовый скрипт для проверки подключения к GigaChat API
 */

import axios from 'axios';
import * as dotenv from 'dotenv';
import * as https from 'https';

dotenv.config();

// Создаем HTTPS агент, который игнорирует самоподписанные сертификаты (для GigaChat)
const httpsAgent = new https.Agent({
  rejectUnauthorized: false,
});

interface GigaChatAuthResponse {
  access_token: string;
  expires_at: number;
}

interface GigaChatResponse {
  choices: Array<{
    message: {
      content: string;
      role: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
  model: string;
}

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(color: keyof typeof colors, message: string) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function testGigaChatConnection() {
  console.log('\n' + '='.repeat(60));
  log('cyan', '🔍 ПРОВЕРКА ПОДКЛЮЧЕНИЯ К GIGACHAT API');
  console.log('='.repeat(60) + '\n');

  // Шаг 1: Проверка переменных окружения
  log('blue', '📋 Шаг 1: Проверка конфигурации...');
  
  const apiKey = process.env.GIGACHAT_API_KEY;
  const scope = process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS';
  const model = process.env.GIGACHAT_MODEL || 'GigaChat';

  if (!apiKey) {
    log('red', '❌ ОШИБКА: GIGACHAT_API_KEY не найден в .env файле!');
    log('yellow', '\n💡 Инструкция:');
    console.log('   1. Получите Client ID и Client Secret на https://developers.sber.ru/studio/');
    console.log('   2. Закодируйте в Base64: echo -n "CLIENT_ID:CLIENT_SECRET" | base64');
    console.log('   3. Добавьте в .env файл: GIGACHAT_API_KEY=ваш_base64_ключ');
    console.log('   4. Перезапустите тест\n');
    process.exit(1);
  }

  log('green', '✅ GIGACHAT_API_KEY найден');
  console.log(`   Длина ключа: ${apiKey.length} символов`);
  console.log(`   Первые 10 символов: ${apiKey.substring(0, 10)}...`);
  console.log(`   Scope: ${scope}`);
  console.log(`   Model: ${model}`);
  
  // Проверка формата Base64
  try {
    const decoded = Buffer.from(apiKey, 'base64').toString('utf-8');
    if (decoded.includes(':')) {
      log('green', '   ✓ Формат Base64 корректный (содержит :)');
    } else {
      log('yellow', '   ⚠ Предупреждение: декодированный ключ не содержит ":"');
      log('yellow', '   Формат должен быть: CLIENT_ID:CLIENT_SECRET в Base64');
    }
  } catch (e) {
    log('yellow', '   ⚠ Не удалось проверить формат Base64');
  }
  console.log('');

  // Шаг 2: Получение токена доступа
  log('blue', '🔐 Шаг 2: Получение токена доступа...');
  
  let accessToken: string;
  
  try {
    const authResponse = await axios.post<GigaChatAuthResponse>(
      'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
      { scope },
      {
        headers: {
          'Authorization': `Basic ${apiKey}`,
          'RqUID': `${Date.now()}-${Math.random().toString(36).substring(7)}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        httpsAgent,
      }
    );

    accessToken = authResponse.data.access_token;
    const expiresAt = new Date(authResponse.data.expires_at);

    log('green', '✅ Токен доступа получен успешно!');
    console.log(`   Токен действителен до: ${expiresAt.toLocaleString('ru-RU')}`);
    console.log(`   Длина токена: ${accessToken.length} символов\n`);
  } catch (error: any) {
    log('red', '❌ ОШИБКА при получении токена доступа!');
    
    if (error.response) {
      console.log(`   Статус: ${error.response.status}`);
      console.log(`   Сообщение: ${error.response.data?.message || error.response.statusText}`);
      
      if (error.response.data) {
        console.log(`   Детали ошибки:`, JSON.stringify(error.response.data, null, 2));
      }
      
      log('yellow', '\n💡 Возможные причины:');
      
      if (error.response.status === 400) {
        console.log('   - Неверный формат API ключа (должен быть Base64(CLIENT_ID:CLIENT_SECRET))');
        console.log('   - Проверьте что используете правильный SCOPE');
        console.log('   - Убедитесь что нет лишних пробелов или переносов строк');
        console.log('\n   Правильный формат создания ключа:');
        console.log('   echo -n "CLIENT_ID:CLIENT_SECRET" | base64');
      } else if (error.response.status === 401) {
        console.log('   - Неверный Client ID или Client Secret');
        console.log('   - Ошибка при Base64 кодировании');
        console.log('   - Проект заблокирован или неактивен');
      }
      
      console.log('\n   Проверьте GIGACHAT_API_KEY в .env файле');
      console.log('   Инструкция: GIGACHAT_SETUP_REQUIRED.md');
    } else {
      console.log(`   ${error.message}`);
    }
    process.exit(1);
  }

  // Шаг 3: Тестовый запрос к API
  log('blue', '💬 Шаг 3: Отправка тестового запроса...');
  
  try {
    const testMessage = 'Привет! Ответь одним словом: как дела?';
    console.log(`   Запрос: "${testMessage}"`);

    const chatResponse = await axios.post<GigaChatResponse>(
      'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
      {
        model,
        messages: [
          {
            role: 'user',
            content: testMessage,
          }
        ],
        temperature: 0.7,
        max_tokens: 100,
      },
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        httpsAgent,
      }
    );

    const reply = chatResponse.data.choices[0]?.message?.content;
    const tokensUsed = chatResponse.data.usage?.total_tokens || 0;

    log('green', '✅ Ответ от GigaChat получен!');
    console.log(`   Ответ: "${reply}"`);
    console.log(`   Использовано токенов: ${tokensUsed}`);
    console.log(`   Модель: ${chatResponse.data.model}\n`);

  } catch (error: any) {
    log('red', '❌ ОШИБКА при отправке запроса к GigaChat API!');
    
    if (error.response) {
      console.log(`   Статус: ${error.response.status}`);
      console.log(`   Сообщение: ${error.response.data?.message || error.response.statusText}`);
    } else {
      console.log(`   ${error.message}`);
    }
    process.exit(1);
  }

  // Шаг 4: Проверка модерации (если включена)
  if (process.env.ENABLE_AI_MODERATION === 'true') {
    log('blue', '🛡️ Шаг 4: Тестирование AI-модерации...');
    
    try {
      const moderationMessage = 'Привет, как дела?';
      console.log(`   Тестовое сообщение: "${moderationMessage}"`);

      const moderationResponse = await axios.post<GigaChatResponse>(
        'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
        {
          model,
          messages: [
            {
              role: 'system',
              content: `Ты - модератор контента. Проверь сообщение на нецензурную лексику.
Если нецензурная лексика есть - верни JSON: {"hasProfanity": true, "cleaned": "исправленное", "warning": "предупреждение"}
Если нецензурной лексики нет - верни JSON: {"hasProfanity": false, "original": "исходное сообщение"}
Отвечай ТОЛЬКО JSON, без текста.`
            },
            {
              role: 'user',
              content: moderationMessage,
            }
          ],
          temperature: 0.3,
          max_tokens: 300,
        },
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          httpsAgent,
        }
      );

      const moderationResult = moderationResponse.data.choices[0]?.message?.content;
      
      log('green', '✅ AI-модерация работает!');
      console.log(`   Результат: ${moderationResult}\n`);

    } catch (error: any) {
      log('yellow', '⚠️ AI-модерация недоступна (не критично)');
      console.log(`   ${error.message}\n`);
    }
  }

  // Итоговый результат
  console.log('='.repeat(60));
  log('green', '🎉 ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ УСПЕШНО!');
  console.log('='.repeat(60));
  console.log('');
  log('cyan', '✅ GigaChat API подключен и работает корректно');
  console.log('✅ Бот готов к использованию');
  console.log('');
  log('blue', '📝 Следующие шаги:');
  console.log('   1. Перезапустите бота: docker compose restart');
  console.log('   2. Отправьте боту сообщение в Telegram');
  console.log('   3. Проверьте логи: docker compose logs -f bot');
  console.log('');
}

// Запуск теста
testGigaChatConnection().catch((error) => {
  log('red', `\n❌ Непредвиденная ошибка: ${error.message}`);
  console.error(error);
  process.exit(1);
});

