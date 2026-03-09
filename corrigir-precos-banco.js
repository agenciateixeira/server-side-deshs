/**
 * Script para corrigir preços já salvos no banco de dados
 * Divide por 100 todos os preços que estão em centavos (> 1000)
 */

const config = require('./config.js');
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = config.SUPABASE_SERVICE_KEY;

const headers = {
  'apikey': SUPABASE_SERVICE_KEY,
  'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation'
};

async function corrigirPrecos() {
  console.log('🔧 CORRIGINDO PREÇOS NO BANCO DE DADOS\n');
  console.log('='.repeat(80));

  // 1. CORRIGIR LEADS
  console.log('\n📝 CORRIGINDO TABELA: leads');
  console.log('-'.repeat(80));

  const leadsRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=id,produto_nome,valor_produto&valor_produto=gt.1000`, {headers});
  const leadsComErro = await leadsRes.json();

  console.log(`Encontrados: ${leadsComErro.length} leads com preço errado\n`);

  if (leadsComErro.length > 0) {
    for (const lead of leadsComErro) {
      const precoCorreto = lead.valor_produto / 100;

      console.log(`[${lead.id.slice(0, 8)}...] ${lead.produto_nome}`);
      console.log(`   Antes: R$ ${lead.valor_produto.toFixed(2)}`);
      console.log(`   Depois: R$ ${precoCorreto.toFixed(2)}`);

      // Atualizar
      const updateRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?id=eq.${lead.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ valor_produto: precoCorreto })
      });

      if (updateRes.ok) {
        console.log(`   ✅ Corrigido\n`);
      } else {
        console.log(`   ❌ Erro ao corrigir\n`);
      }
    }
  } else {
    console.log('✅ Nenhum lead com preço errado\n');
  }

  // 2. CORRIGIR PAGE_VIEWS
  console.log('\n📄 CORRIGINDO TABELA: page_views');
  console.log('-'.repeat(80));

  const pageViewsRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=id,produto_nome,produto_preco&produto_preco=gt.1000`, {headers});
  const pageViewsComErro = await pageViewsRes.json();

  console.log(`Encontrados: ${pageViewsComErro.length} page views com preço errado\n`);

  if (pageViewsComErro.length > 0) {
    for (const pv of pageViewsComErro) {
      const precoCorreto = pv.produto_preco / 100;

      console.log(`[${pv.id.slice(0, 8)}...] ${pv.produto_nome}`);
      console.log(`   Antes: R$ ${pv.produto_preco.toFixed(2)}`);
      console.log(`   Depois: R$ ${precoCorreto.toFixed(2)}`);

      // Atualizar
      const updateRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?id=eq.${pv.id}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ produto_preco: precoCorreto })
      });

      if (updateRes.ok) {
        console.log(`   ✅ Corrigido\n`);
      } else {
        console.log(`   ❌ Erro ao corrigir\n`);
      }
    }
  } else {
    console.log('✅ Nenhum page view com preço errado\n');
  }

  // 3. VERIFICAÇÃO FINAL
  console.log('\n\n📊 VERIFICAÇÃO FINAL');
  console.log('='.repeat(80));

  const leadsVerifyRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=id&valor_produto=gt.1000`, {headers});
  const leadsAindaErrados = await leadsVerifyRes.json();

  const pageViewsVerifyRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=id&produto_preco=gt.1000`, {headers});
  const pageViewsAindaErrados = await pageViewsVerifyRes.json();

  console.log(`\nLeads com preço > 1000: ${leadsAindaErrados.length}`);
  console.log(`Page views com preço > 1000: ${pageViewsAindaErrados.length}`);

  if (leadsAindaErrados.length === 0 && pageViewsAindaErrados.length === 0) {
    console.log('\n🎉 TODOS OS PREÇOS CORRIGIDOS COM SUCESSO!\n');
  } else {
    console.log('\n⚠️ Ainda há preços para corrigir. Execute o script novamente.\n');
  }

  console.log('='.repeat(80));

  // 4. MOSTRAR EXEMPLO
  console.log('\n\n📊 EXEMPLO DE DADOS CORRIGIDOS\n');
  console.log('='.repeat(80));

  const exemploRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=produto_nome,valor_produto,created_at&order=created_at.desc&limit=3`, {headers});
  const exemplos = await exemploRes.json();

  if (exemplos.length > 0) {
    exemplos.forEach((lead, idx) => {
      console.log(`[${idx + 1}] ${lead.produto_nome || 'Produto'}`);
      console.log(`    Valor: R$ ${lead.valor_produto}`);
      console.log(`    Data: ${new Date(lead.created_at).toLocaleString('pt-BR')}\n`);
    });
  }

  console.log('='.repeat(80));
}

corrigirPrecos().catch(console.error);
