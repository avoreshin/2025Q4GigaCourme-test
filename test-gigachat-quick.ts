#!/usr/bin/env ts-node
/**
 * Быстрый тест подключения к GigaChat
 */

import axios from 'axios';
import * as https from 'https';
import * as dotenv from 'dotenv';

dotenv.config();

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

async function quickTest() {
  console.log('\n🔍 Быстрый тест GigaChat...\n');

  const apiKey = process.env.GIGACHAT_API_KEY;
  const scope = process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS';

  if (!apiKey) {
    console.log('❌ GIGACHAT_API_KEY не найден в .env\n');
    process.exit(1);
  }

  try {
    // Шаг 1: Получение токена
    console.log('📡 Получение токена...');
    const authResponse = await axios.post(
      'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
      `scope=${scope}`,
      {
        headers: {
          'Authorization': `Basic ${apiKey}`,
          'RqUID': Date.now().toString(),
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        httpsAgent,
      }
    );

    const token = authResponse.data.access_token;
    console.log('✅ Токен получен\n');

    // Шаг 2: Тестовый запрос
    console.log('💬 Отправка тестового сообщения...');
    const chatResponse = await axios.post(
      'https://gigachat.devices.sberbank.ru/api/v1/chat/completions',
      {
        model: process.env.GIGACHAT_MODEL || 'GigaChat-2',
        messages: [{ role: 'user', content: 'Привет! Скажи "работает"' }],
        max_tokens: 50,
      },
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        httpsAgent,
      }
    );

    const reply = chatResponse.data.choices[0]?.message?.content;
    console.log(`✅ Ответ: "${reply}"\n`);

    console.log('🎉 GigaChat работает!\n');

  } catch (error: any) {
    console.log(`❌ Ошибка: ${error.response?.status || error.message}`);
    
    if (error.response?.status === 400 || error.response?.status === 401) {
      console.log('\n💡 Проверьте:');
      console.log('   1. GIGACHAT_API_KEY в .env');
      console.log('   2. Проект активирован на https://developers.sber.ru/studio/\n');
    }
    
    process.exit(1);
  }
}

quickTest();

