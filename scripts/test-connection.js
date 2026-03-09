/**
 * GTX - Teste de Conexão
 * Testa conexão com Supabase e Meta CAPI
 *
 * Executar: npm test
 */

require('dotenv').config({ path: './config/.env' });

const CONFIG = {
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  pixelId: process.env.META_PIXEL_ID,
  accessToken: process.env.META_ACCESS_TOKEN
};

console.log('🧪 GTX - Teste de Conexão');
console.log('=========================\n');

// ============================================
// TESTE 1: Supabase
// ============================================

async function testSupabase() {
  console.log('📊 Testando Supabase...');

  try {
    // Verificar tabelas
    const response = await fetch(
      `${CONFIG.supabaseUrl}/rest/v1/sessions?limit=1`,
      {
        headers: {
          'apikey': CONFIG.supabaseKey,
          'Authorization': `Bearer ${CONFIG.supabaseKey}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    console.log('✅ Supabase conectado!');
    console.log(`   URL: ${CONFIG.supabaseUrl}`);
    console.log(`   Tabela 'sessions' acessível: ✓`);
    console.log(`   Total de registros: ${data.length}`);

    return true;

  } catch (error) {
    console.error('❌ Erro ao conectar Supabase:', error.message);
    return false;
  }
}

// ============================================
// TESTE 2: Meta CAPI
// ============================================

async function testMetaCAPI() {
  console.log('\n📊 Testando Meta CAPI...');

  try {
    // Testar endpoint
    const capiUrl = `https://graph.facebook.com/v21.0/${CONFIG.pixelId}/events`;

    // Enviar evento de teste
    const testPayload = {
      data: [{
        event_name: 'PageView',
        event_time: Math.floor(Date.now() / 1000),
        event_id: 'test_' + Date.now(),
        action_source: 'website',
        user_data: {
          client_ip_address: '127.0.0.1',
          client_user_agent: 'Mozilla/5.0 (Test)'
        }
      }],
      test_event_code: 'TEST' + Math.random().toString(36).substr(2, 5).toUpperCase()
    };

    const response = await fetch(`${capiUrl}?access_token=${CONFIG.accessToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testPayload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${JSON.stringify(result)}`);
    }

    console.log('✅ Meta CAPI conectado!');
    console.log(`   Pixel ID: ${CONFIG.pixelId}`);
    console.log(`   Events received: ${result.events_received || 0}`);
    console.log(`   Test event code: ${testPayload.test_event_code}`);
    console.log(`   Veja em: https://business.facebook.com/events_manager2/list/pixel/${CONFIG.pixelId}/test_events`);

    return true;

  } catch (error) {
    console.error('❌ Erro ao conectar Meta CAPI:', error.message);
    return false;
  }
}

// ============================================
// TESTE 3: Credenciais
// ============================================

function testCredentials() {
  console.log('\n📊 Verificando Credenciais...');

  const checks = {
    'SUPABASE_URL': CONFIG.supabaseUrl,
    'SUPABASE_SERVICE_ROLE_KEY': CONFIG.supabaseKey,
    'META_PIXEL_ID': CONFIG.pixelId,
    'META_ACCESS_TOKEN': CONFIG.accessToken
  };

  let allOk = true;

  Object.entries(checks).forEach(([key, value]) => {
    if (!value) {
      console.error(`❌ ${key} não configurado`);
      allOk = false;
    } else {
      console.log(`✅ ${key} configurado`);
    }
  });

  return allOk;
}

// ============================================
// EXECUTAR TESTES
// ============================================

async function main() {
  const credOk = testCredentials();

  if (!credOk) {
    console.log('\n❌ Configure as credenciais em config/.env');
    process.exit(1);
  }

  const supabaseOk = await testSupabase();
  const metaOk = await testMetaCAPI();

  console.log('\n=========================');
  console.log('📊 RESUMO DOS TESTES');
  console.log('=========================');
  console.log(`Credenciais: ${credOk ? '✅' : '❌'}`);
  console.log(`Supabase: ${supabaseOk ? '✅' : '❌'}`);
  console.log(`Meta CAPI: ${metaOk ? '✅' : '❌'}`);

  if (supabaseOk && metaOk) {
    console.log('\n✅ Tudo funcionando! Sistema pronto para uso.\n');
  } else {
    console.log('\n❌ Há problemas. Verifique as configurações.\n');
    process.exit(1);
  }
}

main();
