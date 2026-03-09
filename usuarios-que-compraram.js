/**
 * Script para listar usuários que COMPRARAM
 * Com análise completa da jornada até a compra
 */

const config = require('./config.js');
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = config.SUPABASE_SERVICE_KEY;

const headers = {
  'apikey': SUPABASE_SERVICE_KEY,
  'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
};

async function usuariosQueCompraram() {
  console.log('💰 USUÁRIOS QUE COMPRARAM\n');
  console.log('='.repeat(100));

  // Buscar todas as compras
  const purchasesRes = await fetch(`${SUPABASE_URL}/rest/v1/purchases?select=*&order=created_at.desc`, {headers});
  const purchases = await purchasesRes.json();

  if (purchases.length === 0) {
    console.log('\n❌ Nenhuma compra registrada ainda');
    console.log('💡 Configure o webhook do Shopify para capturar purchases\n');
    console.log('='.repeat(100));
    return;
  }

  console.log(`\n📊 Total de compras: ${purchases.length}\n`);
  console.log('='.repeat(100));

  let valorTotal = 0;
  let valorMedio = 0;

  for (let i = 0; i < purchases.length; i++) {
    const purchase = purchases[i];
    valorTotal += parseFloat(purchase.total || 0);

    console.log(`\n\n💰 COMPRA #${i + 1}/${purchases.length}`);
    console.log('─'.repeat(100));
    console.log(`Pedido: ${purchase.order_id} (${purchase.order_name || 'N/A'})`);
    console.log(`Data: ${new Date(purchase.created_at).toLocaleString('pt-BR')}`);
    console.log(`Valor: R$ ${purchase.total}`);
    console.log(`Status: ${purchase.financial_status || 'N/A'}`);

    // Cliente
    console.log(`\n👤 CLIENTE:`);
    console.log(`   Nome: ${purchase.nome || 'N/A'}`);
    console.log(`   Email: ${purchase.email || 'N/A'}`);
    console.log(`   Telefone: ${purchase.telefone || 'N/A'}`);
    console.log(`   📍 ${purchase.cidade || '?'}, ${purchase.estado || '?'} - ${purchase.pais || '?'}`);

    // Origem
    if (purchase.utm_source) {
      console.log(`\n📢 ORIGEM DO TRÁFEGO:`);
      console.log(`   Fonte: ${purchase.utm_source || '-'}`);
      console.log(`   Meio: ${purchase.utm_medium || '-'}`);
      console.log(`   Campanha: ${purchase.utm_campaign || '-'}`);
    }

    // Produtos
    if (purchase.produtos) {
      console.log(`\n🛍️ PRODUTOS:`);
      try {
        const produtos = typeof purchase.produtos === 'string' ? JSON.parse(purchase.produtos) : purchase.produtos;
        if (Array.isArray(produtos)) {
          produtos.forEach((p, idx) => {
            const nome = p.name || p.title || p.product_title || 'Produto';
            const qtd = p.quantity || 1;
            const preco = p.price || 0;
            console.log(`   [${idx + 1}] ${nome}`);
            console.log(`       Quantidade: ${qtd} | Preço: R$ ${preco}`);
          });
        }
      } catch (e) {
        console.log(`   (Não foi possível processar produtos)`);
      }
    }

    // Valores
    console.log(`\n💵 VALORES:`);
    console.log(`   Subtotal: R$ ${purchase.subtotal || 0}`);
    if (purchase.desconto > 0) console.log(`   Desconto: -R$ ${purchase.desconto}`);
    if (purchase.frete > 0) console.log(`   Frete: R$ ${purchase.frete}`);
    if (purchase.impostos > 0) console.log(`   Impostos: R$ ${purchase.impostos}`);
    console.log(`   Total: R$ ${purchase.total}`);

    // Jornada até a compra
    const gtx_uid = purchase.gtx_uid;

    if (gtx_uid) {
      // Buscar page views antes da compra
      const pageViewsRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=*&gtx_uid=eq.${gtx_uid}&created_at=lt.${purchase.created_at}&order=created_at.asc`, {headers});
      const pageViews = await pageViewsRes.json();

      if (pageViews.length > 0) {
        console.log(`\n\n🗺️ JORNADA ATÉ A COMPRA:`);
        console.log(`   Total de páginas visitadas: ${pageViews.length}`);

        // Primeira visita
        const primeiraVisita = new Date(pageViews[0].created_at);
        const dataCompra = new Date(purchase.created_at);
        const diffMs = dataCompra - primeiraVisita;
        const diffMinutos = Math.round(diffMs / (1000 * 60));
        const diffHoras = Math.round(diffMinutos / 60);
        const diffDias = Math.round(diffHoras / 24);

        console.log(`   Primeira visita: ${primeiraVisita.toLocaleString('pt-BR')}`);
        console.log(`   Tempo até compra: ${diffDias > 0 ? `${diffDias} dia(s)` : diffHoras > 0 ? `${diffHoras} hora(s)` : `${diffMinutos} minuto(s)`}`);

        // Resumo de páginas visitadas
        const pageTypes = {};
        pageViews.forEach(pv => {
          pageTypes[pv.page_type] = (pageTypes[pv.page_type] || 0) + 1;
        });

        console.log(`\n   Páginas visitadas:`);
        Object.entries(pageTypes)
          .sort((a, b) => b[1] - a[1])
          .forEach(([type, count]) => {
            console.log(`      ${type}: ${count}x`);
          });

        // Produtos visualizados
        const produtosVisualizados = pageViews.filter(pv => pv.page_type === 'product' && pv.produto_nome);
        if (produtosVisualizados.length > 0) {
          console.log(`\n   Produtos visualizados antes da compra (${produtosVisualizados.length}):`);

          const produtosUnicos = {};
          produtosVisualizados.forEach(pv => {
            produtosUnicos[pv.produto_nome] = (produtosUnicos[pv.produto_nome] || 0) + 1;
          });

          Object.entries(produtosUnicos)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .forEach(([nome, count]) => {
              console.log(`      • ${nome} (${count}x)`);
            });
        }

        // Mostrar jornada completa (primeiras 10 páginas)
        console.log(`\n   Sequência de navegação (primeiras 10):`);
        pageViews.slice(0, 10).forEach((pv, idx) => {
          const time = new Date(pv.created_at).toLocaleTimeString('pt-BR');
          const produto = pv.produto_nome ? ` - ${pv.produto_nome}` : '';
          console.log(`      ${idx + 1}. [${time}] ${pv.page_type}${produto}`);
        });

        if (pageViews.length > 10) {
          console.log(`      ... e mais ${pageViews.length - 10} páginas`);
        }
      } else {
        console.log(`\n   (Sem dados de navegação - sistema instalado após a compra)`);
      }

      // Buscar leads (add to cart)
      const leadsRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=*&gtx_uid=eq.${gtx_uid}&created_at=lt.${purchase.created_at}&order=created_at.asc`, {headers});
      const leads = await leadsRes.json();

      if (leads.length > 0) {
        console.log(`\n\n📝 EVENTOS ANTES DA COMPRA:`);
        leads.forEach((lead, idx) => {
          const time = new Date(lead.created_at).toLocaleString('pt-BR');
          const produto = lead.produto_nome || 'N/A';
          console.log(`   [${idx + 1}] [${time}] ${lead.evento_tipo} - ${produto}`);
        });
      }
    }

    console.log('\n' + '─'.repeat(100));
  }

  // ESTATÍSTICAS GERAIS
  valorMedio = valorTotal / purchases.length;

  console.log(`\n\n📊 ESTATÍSTICAS DE COMPRAS\n`);
  console.log('='.repeat(100));
  console.log(`Total de compras: ${purchases.length}`);
  console.log(`Valor total: R$ ${valorTotal.toFixed(2)}`);
  console.log(`Ticket médio: R$ ${valorMedio.toFixed(2)}`);

  // Clientes únicos
  const clientesUnicos = new Set(purchases.map(p => p.gtx_uid || p.email).filter(Boolean));
  console.log(`Clientes únicos: ${clientesUnicos.size}`);
  console.log(`Compras por cliente: ${(purchases.length / clientesUnicos.size).toFixed(1)}`);

  // Compras por cidade
  console.log(`\n📍 COMPRAS POR REGIÃO (Top 5):`);
  const cidadeCount = {};
  purchases.forEach(p => {
    const cidade = `${p.cidade || '?'}, ${p.estado || '?'}`;
    cidadeCount[cidade] = (cidadeCount[cidade] || 0) + 1;
  });

  Object.entries(cidadeCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .forEach(([cidade, count]) => {
      const percent = ((count / purchases.length) * 100).toFixed(1);
      console.log(`   ${cidade}: ${count} compra(s) (${percent}%)`);
    });

  // Compras por fonte de tráfego
  const utmSources = purchases.filter(p => p.utm_source);
  if (utmSources.length > 0) {
    console.log(`\n📢 COMPRAS POR FONTE DE TRÁFEGO:`);
    const sourceCount = {};
    utmSources.forEach(p => {
      const source = p.utm_source || 'direto';
      sourceCount[source] = (sourceCount[source] || 0) + 1;
    });

    Object.entries(sourceCount)
      .sort((a, b) => b[1] - a[1])
      .forEach(([source, count]) => {
        const percent = ((count / purchases.length) * 100).toFixed(1);
        console.log(`   ${source}: ${count} compra(s) (${percent}%)`);
      });
  }

  // Status financeiro
  console.log(`\n💳 STATUS FINANCEIRO:`);
  const statusCount = {};
  purchases.forEach(p => {
    const status = p.financial_status || 'desconhecido';
    statusCount[status] = (statusCount[status] || 0) + 1;
  });

  Object.entries(statusCount)
    .sort((a, b) => b[1] - a[1])
    .forEach(([status, count]) => {
      const percent = ((count / purchases.length) * 100).toFixed(1);
      console.log(`   ${status}: ${count} (${percent}%)`);
    });

  console.log('\n' + '='.repeat(100));
}

usuariosQueCompraram().catch(console.error);
