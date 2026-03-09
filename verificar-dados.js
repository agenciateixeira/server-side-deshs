/**
 * Script para verificar dados capturados no Supabase
 */

const config = require('./config.js');
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = config.SUPABASE_SERVICE_KEY;

async function verificarDados() {
  console.log('🔍 Verificando dados no Supabase...\n');

  // Verificar última sessão
  console.log('📊 ÚLTIMA SESSÃO:');
  console.log('='.repeat(80));

  const sessionResponse = await fetch(`${SUPABASE_URL}/rest/v1/sessions?select=session_id,gtx_uid,ip_address,cidade,estado,pais,url_origem,created_at&order=created_at.desc&limit=1`, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });

  const sessions = await sessionResponse.json();

  if (sessions.length > 0) {
    const session = sessions[0];
    console.log(`Session ID: ${session.session_id}`);
    console.log(`GTX User ID: ${session.gtx_uid}`);
    console.log(`IP: ${session.ip_address}`);
    console.log(`Localização: ${session.cidade || '❌ NÃO CAPTURADO'}, ${session.estado || '❌'} - ${session.pais || '❌'}`);
    console.log(`URL: ${session.url_origem}`);
    console.log(`Data: ${new Date(session.created_at).toLocaleString('pt-BR')}`);

    if (!session.cidade || !session.estado || !session.pais) {
      console.log('\n⚠️ PROBLEMA: Geolocalização não foi capturada!');
    } else {
      console.log('\n✅ Geolocalização capturada com sucesso!');
    }
  } else {
    console.log('❌ Nenhuma sessão encontrada');
  }

  console.log('\n');

  // Verificar últimos leads (Add to Cart)
  console.log('🛒 ÚLTIMOS ADD TO CART:');
  console.log('='.repeat(80));

  const leadsResponse = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=evento_tipo,produto_nome,valor_produto,session_id,cidade,estado,created_at&evento_tipo=eq.add_to_cart&order=created_at.desc&limit=3`, {
    headers: {
      'apikey': SUPABASE_SERVICE_KEY,
      'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
    }
  });

  const leads = await leadsResponse.json();

  if (leads.length > 0) {
    leads.forEach((lead, index) => {
      console.log(`\n[${index + 1}] ${lead.produto_nome} - R$ ${lead.valor_produto}`);
      console.log(`    Localização: ${lead.cidade}, ${lead.estado}`);
      console.log(`    Session: ${lead.session_id}`);
      console.log(`    Data: ${new Date(lead.created_at).toLocaleString('pt-BR')}`);
    });
    console.log(`\n✅ Total de Add to Carts: ${leads.length}`);
  } else {
    console.log('❌ Nenhum Add to Cart encontrado ainda');
    console.log('💡 Adicione um produto ao carrinho na loja para testar!');
  }

  console.log('\n' + '='.repeat(80));
}

verificarDados().catch(console.error);
