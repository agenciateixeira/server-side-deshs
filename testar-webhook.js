/**
 * Testar webhook localmente
 * Simula um pedido do Shopify
 */

const WEBHOOK_URL = 'https://webhook-h954tcbft-guilhermes-projects-2870101b.vercel.app/webhook/shopify';

// Pedido de teste (formato Shopify)
const testOrder = {
  id: 999999999,
  order_number: 1001,
  name: "#1001",
  email: "teste@example.com",
  created_at: new Date().toISOString(),
  customer: {
    id: 888888888,
    email: "teste@example.com",
    first_name: "Cliente",
    last_name: "Teste",
    phone: "+5511999999999"
  },
  line_items: [
    {
      id: 777777777,
      variant_id: 666666666,
      title: "Produto Teste",
      quantity: 1,
      price: "169.90",
      sku: "TEST-001",
      name: "Produto Teste"
    }
  ],
  subtotal_price: "169.90",
  total_price: "169.90",
  total_tax: "0.00",
  total_discounts: "0.00",
  financial_status: "paid",
  fulfillment_status: null,
  shipping_address: {
    first_name: "Cliente",
    last_name: "Teste",
    address1: "Rua Teste, 123",
    city: "São Paulo",
    province: "SP",
    country: "Brazil",
    country_code: "BR",
    zip: "01000-000"
  }
};

async function testarWebhook() {
  console.log('🧪 TESTANDO WEBHOOK\n');
  console.log('URL:', WEBHOOK_URL);
  console.log('\nEnviando pedido de teste...\n');

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Topic': 'orders/create',
        'X-Shopify-Shop-Domain': '9n1yn3-cw.myshopify.com'
      },
      body: JSON.stringify(testOrder)
    });

    const responseText = await response.text();

    console.log('📊 RESPOSTA DO WEBHOOK:');
    console.log('Status:', response.status, response.statusText);
    console.log('Body:', responseText);
    console.log('');

    if (response.ok) {
      console.log('✅ Webhook respondeu OK!');
      console.log('\n💡 Agora execute: node usuarios-que-compraram.js');
    } else {
      console.log('❌ Webhook retornou erro');
      console.log('\n🔍 Verifique:');
      console.log('1. Variáveis de ambiente na Vercel');
      console.log('2. SUPABASE_SERVICE_KEY está correto');
      console.log('3. Tabela "purchases" existe no Supabase');
    }

  } catch (error) {
    console.error('❌ Erro ao chamar webhook:', error.message);
    console.log('\n🔍 Verifique:');
    console.log('1. URL do webhook está correta');
    console.log('2. Webhook está deployado na Vercel');
  }
}

testarWebhook();
