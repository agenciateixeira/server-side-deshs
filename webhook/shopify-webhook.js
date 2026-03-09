/**
 * Webhook do Shopify para capturar Purchases
 * Deploy: Vercel, Netlify ou qualquer serverless
 */

const crypto = require('crypto');

// Configurações - OBRIGATÓRIO configurar no Vercel
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;
const SHOPIFY_WEBHOOK_SECRET = process.env.SHOPIFY_WEBHOOK_SECRET;
const META_PIXEL_ID = process.env.META_PIXEL_ID;
const META_ACCESS_TOKEN = process.env.META_ACCESS_TOKEN;

/**
 * Verificar assinatura do webhook Shopify
 */
function verifyWebhook(data, hmacHeader) {
  if (!SHOPIFY_WEBHOOK_SECRET) {
    console.warn('⚠️ SHOPIFY_WEBHOOK_SECRET não configurado - pulando verificação');
    return true;
  }

  const hash = crypto
    .createHmac('sha256', SHOPIFY_WEBHOOK_SECRET)
    .update(data, 'utf8')
    .digest('base64');

  return hash === hmacHeader;
}

/**
 * Normalizar preço (Shopify envia em string)
 */
function normalizePrice(price) {
  if (!price) return 0;
  const numPrice = parseFloat(price);
  return isNaN(numPrice) ? 0 : numPrice;
}

/**
 * Buscar GTX_UID do cliente por email
 */
async function getGTXUIDByEmail(email) {
  if (!email) return null;

  try {
    // Buscar em leads
    const leadsRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=gtx_uid,session_id&email=eq.${email}&order=created_at.desc&limit=1`, {
      headers: {
        'apikey': SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
      }
    });

    const leads = await leadsRes.json();

    if (leads && leads.length > 0) {
      return {
        gtx_uid: leads[0].gtx_uid,
        session_id: leads[0].session_id
      };
    }

    // Fallback: buscar em sessions por qualquer campo
    const sessionsRes = await fetch(`${SUPABASE_URL}/rest/v1/sessions?select=gtx_uid,session_id&order=created_at.desc&limit=1`, {
      headers: {
        'apikey': SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
      }
    });

    const sessions = await sessionsRes.json();

    if (sessions && sessions.length > 0) {
      return {
        gtx_uid: sessions[0].gtx_uid,
        session_id: sessions[0].session_id
      };
    }

    return null;
  } catch (error) {
    console.error('Erro ao buscar GTX_UID:', error);
    return null;
  }
}

/**
 * Buscar dados de tracking (UTMs, geo, etc) por GTX_UID
 */
async function getTrackingData(gtx_uid) {
  if (!gtx_uid) return {};

  try {
    const sessionRes = await fetch(`${SUPABASE_URL}/rest/v1/sessions?select=*&gtx_uid=eq.${gtx_uid}&order=created_at.desc&limit=1`, {
      headers: {
        'apikey': SUPABASE_SERVICE_KEY,
        'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
      }
    });

    const sessions = await sessionRes.json();

    if (sessions && sessions.length > 0) {
      const session = sessions[0];
      return {
        utm_source: session.utm_source,
        utm_medium: session.utm_medium,
        utm_campaign: session.utm_campaign,
        utm_content: session.utm_content,
        utm_term: session.utm_term,
        fbp: session.fbp,
        fbc: session.fbc,
        gclid: session.gclid,
        ip_address: session.ip_address,
        user_agent: session.user_agent,
        pais: session.pais,
        pais_codigo: session.pais_codigo,
        estado: session.estado,
        estado_codigo: session.estado_codigo,
        cidade: session.cidade
      };
    }

    return {};
  } catch (error) {
    console.error('Erro ao buscar tracking data:', error);
    return {};
  }
}

/**
 * Enviar evento Purchase para Meta Conversions API
 */
async function sendToMetaCAPI(purchaseData, order) {
  if (!META_PIXEL_ID || !META_ACCESS_TOKEN) {
    console.warn('⚠️ Meta Pixel ID ou Access Token não configurado - pulando envio para Meta');
    return null;
  }

  try {
    // Hash de dados do usuário (SHA256)
    const hashData = (data) => {
      if (!data) return null;
      return crypto.createHash('sha256').update(data.toLowerCase().trim()).digest('hex');
    };

    // Dados do usuário (hashed)
    const userData = {
      em: purchaseData.email ? hashData(purchaseData.email) : null,
      ph: purchaseData.telefone ? hashData(purchaseData.telefone.replace(/\D/g, '')) : null,
      fn: purchaseData.nome ? hashData(purchaseData.nome.split(' ')[0]) : null,
      ln: purchaseData.nome ? hashData(purchaseData.nome.split(' ').slice(1).join(' ')) : null,
      ct: purchaseData.cidade ? hashData(purchaseData.cidade) : null,
      st: purchaseData.estado ? hashData(purchaseData.estado) : null,
      country: purchaseData.pais_codigo ? hashData(purchaseData.pais_codigo) : null,
      external_id: purchaseData.gtx_uid ? hashData(purchaseData.gtx_uid) : null,
      client_ip_address: purchaseData.ip_address || null,
      client_user_agent: purchaseData.user_agent || null,
      fbc: purchaseData.fbc || null,
      fbp: purchaseData.fbp || null
    };

    // Remover campos null
    Object.keys(userData).forEach(key => {
      if (userData[key] === null) delete userData[key];
    });

    // Produtos
    const produtos = JSON.parse(purchaseData.produtos || '[]');
    const contentIds = produtos.map(p => String(p.id));
    const contents = produtos.map(p => ({
      id: String(p.id),
      quantity: p.quantity,
      item_price: p.price
    }));

    // Event data
    const eventData = {
      event_name: 'Purchase',
      event_time: Math.floor(new Date(order.created_at).getTime() / 1000),
      event_source_url: `https://deshsbrand.com.br/`,
      action_source: 'website',
      user_data: userData,
      custom_data: {
        currency: 'BRL',
        value: purchaseData.total,
        content_type: 'product',
        content_ids: contentIds,
        contents: contents,
        num_items: produtos.reduce((sum, p) => sum + p.quantity, 0)
      },
      event_id: purchaseData.event_id
    };

    // Enviar para Meta CAPI
    const metaResponse = await fetch(`https://graph.facebook.com/v21.0/${META_PIXEL_ID}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        data: [eventData],
        access_token: META_ACCESS_TOKEN,
        test_event_code: process.env.META_TEST_CODE || undefined
      })
    });

    const metaResult = await metaResponse.json();

    if (metaResponse.ok) {
      console.log('✅ Evento enviado para Meta CAPI:', metaResult);
      return metaResult;
    } else {
      console.error('❌ Erro ao enviar para Meta CAPI:', metaResult);
      return null;
    }

  } catch (error) {
    console.error('❌ Erro ao enviar para Meta CAPI:', error);
    return null;
  }
}

/**
 * Processar pedido do Shopify
 */
async function processOrder(order) {
  console.log('📦 Processando pedido:', order.order_number);

  // Dados do cliente
  const customer = order.customer || {};
  const email = customer.email || order.email || order.contact_email;
  const nome = customer.first_name && customer.last_name
    ? `${customer.first_name} ${customer.last_name}`
    : customer.name || '';
  const telefone = customer.phone || order.phone || order.billing_address?.phone || '';

  // Buscar GTX_UID
  const tracking = await getGTXUIDByEmail(email);
  const gtx_uid = tracking?.gtx_uid || null;
  const session_id = tracking?.session_id || null;

  // Buscar dados de tracking (UTMs, geo, etc)
  const trackingData = gtx_uid ? await getTrackingData(gtx_uid) : {};

  // Endereço
  const shippingAddress = order.shipping_address || order.billing_address || {};
  const cidade = shippingAddress.city || trackingData.cidade || null;
  const estado = shippingAddress.province || trackingData.estado || null;
  const pais = shippingAddress.country || trackingData.pais || null;
  const pais_codigo = shippingAddress.country_code || trackingData.pais_codigo || null;

  // Produtos
  const produtos = (order.line_items || []).map(item => ({
    id: item.variant_id || item.product_id,
    sku: item.sku,
    name: item.name || item.title,
    quantity: item.quantity,
    price: normalizePrice(item.price),
    total: normalizePrice(item.price) * item.quantity
  }));

  // Valores
  const subtotal = normalizePrice(order.subtotal_price || order.total_line_items_price);
  const desconto = normalizePrice(order.total_discounts);
  const frete = normalizePrice(order.total_shipping_price_set?.shop_money?.amount || order.shipping_lines?.[0]?.price || 0);
  const impostos = normalizePrice(order.total_tax);
  const total = normalizePrice(order.total_price);

  // Event ID único
  const event_id = `purchase_${order.id}_${Date.now()}`;

  // Montar objeto purchase
  const purchaseData = {
    gtx_uid,
    session_id,
    nome,
    email,
    telefone,
    order_id: String(order.id),
    order_number: String(order.order_number || order.name),
    order_name: order.name,
    produtos: JSON.stringify(produtos),
    subtotal,
    desconto,
    frete,
    impostos,
    total,
    ip_address: trackingData.ip_address || null,
    user_agent: trackingData.user_agent || null,
    fbp: trackingData.fbp || null,
    fbc: trackingData.fbc || null,
    gclid: trackingData.gclid || null,
    event_id,
    utm_source: trackingData.utm_source || null,
    utm_medium: trackingData.utm_medium || null,
    utm_campaign: trackingData.utm_campaign || null,
    utm_content: trackingData.utm_content || null,
    utm_term: trackingData.utm_term || null,
    pais,
    pais_codigo,
    estado,
    cidade,
    financial_status: order.financial_status,
    fulfillment_status: order.fulfillment_status,
    order_created_at: order.created_at
  };

  console.log('💾 Salvando purchase no Supabase...');

  // Salvar no Supabase
  const response = await fetch(`${SUPABASE_URL}/rest/v1/purchases`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
      'Prefer': 'return=representation'
    },
    body: JSON.stringify(purchaseData)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Erro ao salvar purchase: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  console.log('✅ Purchase salvo:', result[0]?.id);

  // Enviar para Meta CAPI
  console.log('📤 Enviando evento para Meta CAPI...');
  await sendToMetaCAPI(purchaseData, order);

  return result[0];
}

/**
 * Handler principal (Vercel/Netlify)
 */
module.exports = async (req, res) => {
  // Apenas POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verificar assinatura
    const hmacHeader = req.headers['x-shopify-hmac-sha256'];
    const rawBody = JSON.stringify(req.body);

    if (!verifyWebhook(rawBody, hmacHeader)) {
      console.error('❌ Assinatura inválida');
      return res.status(401).json({ error: 'Invalid signature' });
    }

    const order = req.body;

    console.log('🎉 Webhook recebido do Shopify');
    console.log('📦 Pedido:', order.order_number);
    console.log('💰 Valor:', order.total_price);

    // Processar pedido
    const purchase = await processOrder(order);

    return res.status(200).json({
      success: true,
      purchase_id: purchase.id,
      order_number: order.order_number
    });

  } catch (error) {
    console.error('❌ Erro ao processar webhook:', error);

    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
};

/**
 * Handler para Express/Node.js direto
 */
module.exports.handler = module.exports;
