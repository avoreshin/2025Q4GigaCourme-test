#!/usr/bin/env ts-node

/**
 * Тест разных форматов запроса к GigaChat OAuth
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

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

async function testFormat(formatName: string, requestConfig: any) {
  log('blue', `\n🧪 Тест ${formatName}:`);
  console.log('   ' + '-'.repeat(60));
  
  try {
    const startTime = Date.now();
    const response = await axios.post(
      'https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
      requestConfig.data,
      {
        headers: requestConfig.headers,
        httpsAgent,
      }
    );
    
    const duration = Date.now() - startTime;
    log('green', `   ✅ УСПЕХ! Токен получен за ${duration}ms`);
    console.log(`   Токен: ${response.data.access_token.substring(0, 30)}...`);
    return true;
  } catch (error: any) {
    log('red', `   ❌ Ошибка: ${error.response?.status || error.message}`);
    if (error.response?.data) {
      console.log(`   Ответ:`, error.response.data);
    }
    return false;
  }
}

async function runTests() {
  console.log('\n' + '='.repeat(70));
  log('cyan', '🔬 ТЕСТИРОВАНИЕ РАЗНЫХ ФОРМАТОВ ЗАПРОСА К GIGACHAT');
  console.log('='.repeat(70));

  const apiKey = process.env.GIGACHAT_API_KEY;
  const scope = process.env.GIGACHAT_SCOPE || 'GIGACHAT_API_PERS';
  
  if (!apiKey) {
    log('red', '\n❌ GIGACHAT_API_KEY не найден');
    process.exit(1);
  }

  const rqUID = `${Date.now()}-${Math.random().toString(36).substring(7)}`;

  // Формат 1: application/x-www-form-urlencoded (строка)
  const success1 = await testFormat('Form-urlencoded (string)', {
    data: `scope=${scope}`,
    headers: {
      'Authorization': `Basic ${apiKey}`,
      'RqUID': rqUID,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  // Формат 2: application/x-www-form-urlencoded (объект)
  const success2 = await testFormat('Form-urlencoded (object)', {
    data: { scope },
    headers: {
      'Authorization': `Basic ${apiKey}`,
      'RqUID': rqUID + '2',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  // Формат 3: application/json
  const success3 = await testFormat('JSON', {
    data: { scope },
    headers: {
      'Authorization': `Basic ${apiKey}`,
      'RqUID': rqUID + '3',
      'Content-Type': 'application/json',
    },
  });

  // Формат 4: Без RqUID
  const success4 = await testFormat('Без RqUID', {
    data: `scope=${scope}`,
    headers: {
      'Authorization': `Basic ${apiKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  // Формат 5: URLSearchParams
  const success5 = await testFormat('URLSearchParams', {
    data: new URLSearchParams({ scope }).toString(),
    headers: {
      'Authorization': `Basic ${apiKey}`,
      'RqUID': rqUID + '5',
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  });

  console.log('\n' + '='.repeat(70));
  log('cyan', '📊 РЕЗУЛЬТАТЫ:');
  console.log('='.repeat(70));
  console.log(`   Form-urlencoded (string):  ${success1 ? '✅' : '❌'}`);
  console.log(`   Form-urlencoded (object):  ${success2 ? '✅' : '❌'}`);
  console.log(`   JSON:                      ${success3 ? '✅' : '❌'}`);
  console.log(`   Без RqUID:                 ${success4 ? '✅' : '❌'}`);
  console.log(`   URLSearchParams:           ${success5 ? '✅' : '❌'}`);
  console.log('');

  if (success1 || success2 || success3 || success4 || success5) {
    log('green', '🎉 Найден рабочий формат!');
  } else {
    log('red', '❌ Ни один формат не сработал');
    console.log('');
    log('yellow', '💡 Возможные причины:');
    console.log('   1. Неверные Client ID / Client Secret');
    console.log('   2. Проект не активирован на https://developers.sber.ru/studio/');
    console.log('   3. API ключ создан для другого scope');
    console.log('   4. Нужно создать новый проект в GigaChat Studio');
  }
  console.log('');
}

runTests();

