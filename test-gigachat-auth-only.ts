#!/usr/bin/env ts-node

/**
 * Тест OAuth авторизации GigaChat
 * Проверяет только получение токена доступа
 */

import axios from 'axios';
import * as https from 'https';
import * as dotenv from 'dotenv';

dotenv.config();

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

async function testGigaChatAuth() {
  console.log('\n' + '='.repeat(70));
  log('cyan', '🔐 ТЕСТ АВТОРИЗАЦИИ GIGACHAT');
  console.log('='.repeat(70) + '\n');

  const apiKey = process.env.GIGACHAT_API_KEY;
  const scope = process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS';

  if (!apiKey) {
    log('red', '❌ GIGACHAT_API_KEY не найден в .env');
    process.exit(1);
  }

  // Декодируем Base64 чтобы показать формат (но скрываем реальные данные)
  try {
    const decoded = Buffer.from(apiKey, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    
    log('blue', '📋 Информация о ключе:');
    console.log(`   Длина Base64: ${apiKey.length} символов`);
    console.log(`   Декодировано в формате: ${parts.length === 2 ? 'CLIENT_ID:CLIENT_SECRET ✓' : 'Неверный формат ✗'}`);
    
    if (parts.length === 2) {
      console.log(`   Client ID длина: ${parts[0].length} символов`);
      console.log(`   Client Secret длина: ${parts[1].length} символов`);
      console.log(`   Client ID начинается с: ${parts[0].substring(0, 8)}...`);
    }
    console.log(`   Scope: ${scope}\n`);
  } catch (e) {
    log('yellow', '⚠️ Не удалось декодировать Base64\n');
  }

  // Создаем HTTPS агент (игнорируем самоподписанные сертификаты)
  const httpsAgent = new https.Agent({
    rejectUnauthorized: false,
  });

  log('blue', '📡 Отправка запроса на:');
  console.log('   https://ngw.devices.sberbank.ru:9443/api/v2/oauth\n');

  const rqUID = `${Date.now()}-${Math.random().toString(36).substring(7)}`;

  log('blue', '📤 Параметры запроса:');
  console.log(`   Method: POST`);
  console.log(`   Content-Type: application/x-www-form-urlencoded`);
  console.log(`   Authorization: Basic [скрыто]`);
  console.log(`   RqUID: ${rqUID}`);
  console.log(`   Body: scope=${scope}\n`);

  try {
    const startTime = Date.now();
    
    const response = await axios.post(
      'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
      `scope=${scope}`,
      {
        headers: {
          'Authorization': `Basic ${apiKey}`,
          'RqUID': rqUID,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        httpsAgent,
      }
    );

    const duration = Date.now() - startTime;

    log('green', `✅ УСПЕХ! Токен получен за ${duration}ms`);
    console.log('');
    
    log('blue', '📊 Ответ от сервера:');
    console.log(`   access_token: ${response.data.access_token.substring(0, 50)}...`);
    console.log(`   token_type: ${response.data.token_type || 'Bearer'}`);
    
    if (response.data.expires_at) {
      const expiresDate = new Date(response.data.expires_at);
      const expiresIn = Math.floor((response.data.expires_at - Date.now()) / 1000 / 60);
      console.log(`   expires_at: ${expiresDate.toLocaleString('ru-RU')} (через ${expiresIn} минут)`);
    }
    
    console.log('');
    console.log('='.repeat(70));
    log('green', '🎉 АВТОРИЗАЦИЯ ПРОШЛА УСПЕШНО!');
    console.log('='.repeat(70));
    console.log('');
    
    log('cyan', '✅ GigaChat API готов к использованию');
    log('cyan', '✅ Можно запускать бота: docker compose up --build -d');
    console.log('');

  } catch (error: any) {
    log('red', '\n❌ ОШИБКА АВТОРИЗАЦИИ\n');

    if (error.response) {
      console.log(`   HTTP Статус: ${error.response.status} ${error.response.statusText}`);
      console.log(`   URL: ${error.config?.url}`);
      
      if (error.response.data) {
        console.log(`   Ответ сервера:`);
        console.log(JSON.stringify(error.response.data, null, 2));
      }

      console.log('');
      log('yellow', '💡 Возможные решения:');
      console.log('');

      if (error.response.status === 400) {
        console.log('   Ошибка 400 - Bad Request:');
        console.log('   --------------------------------');
        console.log('   1. Проверьте формат тела запроса');
        console.log('   2. Убедитесь что scope корректный: GIGACHAT_API_PERS');
        console.log('   3. Попробуйте другой формат:');
        console.log('      - В .env: GIGACHAT_SCOPE=GIGACHAT_API_PERS');
        console.log('      - Или: GIGACHAT_SCOPE=GIGACHAT_API_CORP (для юр. лиц)');
        console.log('');
        console.log('   4. Проверьте что Client ID и Secret правильные:');
        console.log('      - Зайдите на https://developers.sber.ru/studio/');
        console.log('      - Откройте ваш проект');
        console.log('      - Скопируйте Client ID и Client Secret заново');
        console.log('      - Создайте Base64: echo -n "ID:SECRET" | base64');
        console.log('');
      } else if (error.response.status === 401) {
        console.log('   Ошибка 401 - Unauthorized:');
        console.log('   --------------------------------');
        console.log('   1. Неверный Client ID или Client Secret');
        console.log('   2. Проект не активирован на платформе');
        console.log('   3. API ключ заблокирован или отозван');
        console.log('');
        console.log('   Создайте новый ключ:');
        console.log('   1. https://developers.sber.ru/studio/');
        console.log('   2. Создайте новый проект → GigaChat API');
        console.log('   3. Активируйте проект');
        console.log('   4. Получите новые креденшиалы');
        console.log('');
      } else if (error.response.status === 403) {
        console.log('   Ошибка 403 - Forbidden:');
        console.log('   --------------------------------');
        console.log('   1. У вас нет доступа к GigaChat API');
        console.log('   2. Проект требует активации');
        console.log('   3. Нужно подтвердить условия использования');
        console.log('');
      }

    } else if (error.code === 'ECONNREFUSED') {
      console.log('   Не удается подключиться к серверу');
      console.log('   Проверьте интернет-соединение');
    } else if (error.code === 'ETIMEDOUT') {
      console.log('   Тайм-аут соединения');
      console.log('   Попробуйте позже');
    } else {
      console.log(`   ${error.message}`);
    }

    console.log('');
    process.exit(1);
  }
}

testGigaChatAuth();

