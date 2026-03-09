/**
 * Script para visualizar TODOS os eventos capturados
 */

const config = require('./config.js');
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = config.SUPABASE_SERVICE_KEY;

async function verTodosEventos() {
  console.log('📊 RESUMO COMPLETO - TODOS OS EVENTOS\n');
  console.log('='.repeat(80));

  // 1. Sessões (PageView)
  console.log('\n🌐 SESSÕES (PageView)');
  console.log('-'.repeat(80));

  const sessionsRes = await fetch(`${SUPABASE_URL}/rest/v1/sessions?select=session_id,gtx_uid,ip_address,cidade,estado,pais,created_at&order=created_at.desc&limit=5`, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });

  const sessions = await sessionsRes.json();

  if (sessions.length > 0) {
    sessions.forEach((s, i) => {
      console.log(`\n[${i + 1}] Session: ${s.session_id}`);
      console.log(`    IP: ${s.ip_address}`);
      console.log(`    📍 ${s.cidade || '?'}, ${s.estado || '?'} - ${s.pais || '?'}`);
      console.log(`    🕐 ${new Date(s.created_at).toLocaleString('pt-BR')}`);
    });
    console.log(`\n✅ Total de sessões: ${sessions.length}`);
  } else {
    console.log('❌ Nenhuma sessão encontrada');
  }

  // 2. Add to Cart
  console.log('\n\n🛒 ADD TO CART');
  console.log('-'.repeat(80));

  const atcRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=produto_nome,valor_produto,cidade,estado,created_at&evento_tipo=eq.add_to_cart&order=created_at.desc&limit=5`, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });

  const atcs = await atcRes.json();

  if (atcs.length > 0) {
    atcs.forEach((atc, i) => {
      console.log(`\n[${i + 1}] ${atc.produto_nome} - R$ ${atc.valor_produto}`);
      console.log(`    📍 ${atc.cidade || '?'}, ${atc.estado || '?'}`);
      console.log(`    🕐 ${new Date(atc.created_at).toLocaleString('pt-BR')}`);
    });
    console.log(`\n✅ Total de Add to Carts: ${atcs.length}`);
  } else {
    console.log('❌ Nenhum Add to Cart encontrado');
  }

  // 3. Initiate Checkout
  console.log('\n\n💳 INITIATE CHECKOUT');
  console.log('-'.repeat(80));

  const icRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=produto_nome,valor_produto,cidade,estado,created_at&evento_tipo=eq.initiate_checkout&order=created_at.desc&limit=5`, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });

  const ics = await icRes.json();

  if (ics.length > 0) {
    ics.forEach((ic, i) => {
      console.log(`\n[${i + 1}] ${ic.produto_nome} - R$ ${ic.valor_produto}`);
      console.log(`    📍 ${ic.cidade || '?'}, ${ic.estado || '?'}`);
      console.log(`    🕐 ${new Date(ic.created_at).toLocaleString('pt-BR')}`);
    });
    console.log(`\n✅ Total de Initiate Checkouts: ${ics.length}`);
  } else {
    console.log('❌ Nenhum Initiate Checkout encontrado');
  }

  // 4. Leads Qualificados
  console.log('\n\n📝 LEADS QUALIFICADOS (Formulário Preenchido)');
  console.log('-'.repeat(80));

  const leadsRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=nome,email,telefone,produto_nome,valor_produto,cidade,estado,created_at&evento_tipo=eq.lead&order=created_at.desc&limit=5`, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });

  const leads = await leadsRes.json();

  if (leads.length > 0) {
    leads.forEach((lead, i) => {
      console.log(`\n[${i + 1}] ${lead.nome || 'Nome não capturado'}`);
      console.log(`    📧 ${lead.email}`);
      console.log(`    📱 ${lead.telefone || 'Telefone não capturado'}`);
      console.log(`    🛍️ ${lead.produto_nome} - R$ ${lead.valor_produto}`);
      console.log(`    📍 ${lead.cidade || '?'}, ${lead.estado || '?'}`);
      console.log(`    🕐 ${new Date(lead.created_at).toLocaleString('pt-BR')}`);
    });
    console.log(`\n✅ Total de Leads Qualificados: ${leads.length}`);
  } else {
    console.log('❌ Nenhum Lead Qualificado encontrado');
    console.log('💡 Preencha o formulário do checkout para testar');
  }

  // 5. Purchases
  console.log('\n\n💰 PURCHASES (Compras Finalizadas)');
  console.log('-'.repeat(80));

  const purchasesRes = await fetch(`${SUPABASE_URL}/rest/v1/purchases?select=nome,email,order_id,total,cidade,estado,created_at&order=created_at.desc&limit=5`, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });

  const purchases = await purchasesRes.json();

  if (purchases.length > 0) {
    purchases.forEach((p, i) => {
      console.log(`\n[${i + 1}] ${p.nome}`);
      console.log(`    📧 ${p.email}`);
      console.log(`    🛒 Pedido: ${p.order_id}`);
      console.log(`    💰 Total: R$ ${p.total}`);
      console.log(`    📍 ${p.cidade || '?'}, ${p.estado || '?'}`);
      console.log(`    🕐 ${new Date(p.created_at).toLocaleString('pt-BR')}`);
    });
    console.log(`\n✅ Total de Purchases: ${purchases.length}`);
  } else {
    console.log('❌ Nenhuma Purchase encontrada');
    console.log('💡 Configure o webhook para capturar compras');
  }

  // Resumo Geral
  console.log('\n\n');
  console.log('='.repeat(80));
  console.log('📊 RESUMO GERAL');
  console.log('='.repeat(80));
  console.log(`🌐 Sessões: ${sessions.length}`);
  console.log(`🛒 Add to Carts: ${atcs.length}`);
  console.log(`💳 Initiate Checkouts: ${ics.length}`);
  console.log(`📝 Leads Qualificados: ${leads.length}`);
  console.log(`💰 Purchases: ${purchases.length}`);
  console.log('='.repeat(80));
  console.log('\n');
}

verTodosEventos().catch(console.error);
