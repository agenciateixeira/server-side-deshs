/**
 * Script para consultar dados completos de cada usuário
 * - Quantos acessos por usuário
 * - Quais páginas acessaram
 * - Se comprou
 * - Se abandonou carrinho
 */

const config = require('./config.js');
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = config.SUPABASE_SERVICE_KEY;

const headers = {
  'apikey': SUPABASE_SERVICE_KEY,
  'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
};

async function consultarUsuarios() {
  console.log('👥 CONSULTA COMPLETA DE USUÁRIOS\n');
  console.log('='.repeat(100));

  // Buscar todos os usuários únicos
  const pageViewsRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=gtx_uid`, {headers});
  const allPageViews = await pageViewsRes.json();
  const uniqueUsers = [...new Set(allPageViews.map(pv => pv.gtx_uid))];

  console.log(`\n📊 Total de usuários rastreados: ${uniqueUsers.length}\n`);
  console.log('='.repeat(100));

  for (let i = 0; i < uniqueUsers.length; i++) {
    const gtx_uid = uniqueUsers[i];

    console.log(`\n\n👤 USUÁRIO ${i + 1}/${uniqueUsers.length}`);
    console.log('━'.repeat(100));
    console.log(`GTX UID: ${gtx_uid}`);

    // 1. SESSÕES
    const sessionsRes = await fetch(`${SUPABASE_URL}/rest/v1/sessions?select=*&gtx_uid=eq.${gtx_uid}&order=created_at.desc`, {headers});
    const sessions = await sessionsRes.json();

    if (sessions.length > 0) {
      const session = sessions[0]; // Última sessão
      console.log(`\n📍 LOCALIZAÇÃO: ${session.cidade || '?'}, ${session.estado || '?'} - ${session.pais || '?'}`);
      console.log(`📱 Device: ${session.user_agent ? (session.user_agent.includes('Mobile') ? 'Mobile' : 'Desktop') : '?'}`);
      console.log(`🌐 IP: ${session.ip_address || '?'}`);

      if (session.utm_source) {
        console.log(`\n📢 ORIGEM DO TRÁFEGO:`);
        console.log(`   Fonte: ${session.utm_source || '-'}`);
        console.log(`   Meio: ${session.utm_medium || '-'}`);
        console.log(`   Campanha: ${session.utm_campaign || '-'}`);
      }

      console.log(`\n📊 ESTATÍSTICAS DA SESSÃO:`);
      console.log(`   Total de sessões: ${sessions.length}`);
      console.log(`   Primeira visita: ${new Date(sessions[sessions.length - 1].created_at).toLocaleString('pt-BR')}`);
      console.log(`   Última visita: ${new Date(sessions[0].created_at).toLocaleString('pt-BR')}`);
      console.log(`   Total de páginas vistas: ${session.total_page_views || 0}`);
      console.log(`   Última página: ${session.ultima_pagina_visitada || '-'}`);
    }

    // 2. PAGE VIEWS (Páginas Acessadas)
    const pageViewsRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=*&gtx_uid=eq.${gtx_uid}&order=created_at.asc`, {headers});
    const pageViews = await pageViewsRes.json();

    console.log(`\n\n📄 PÁGINAS ACESSADAS (${pageViews.length} páginas):`);
    console.log('─'.repeat(100));

    if (pageViews.length > 0) {
      pageViews.forEach((pv, idx) => {
        const time = pv.time_on_page ? `${pv.time_on_page}s` : '-';
        const scroll = pv.scroll_depth ? `${pv.scroll_depth}%` : '-';
        const date = new Date(pv.created_at).toLocaleTimeString('pt-BR');
        const produto = pv.produto_nome ? ` - ${pv.produto_nome}` : '';

        console.log(`   [${idx + 1}] [${date}] ${pv.page_type.padEnd(12)}${produto}`);
        console.log(`       Tempo: ${time.padEnd(6)} | Scroll: ${scroll.padEnd(5)} | Device: ${pv.device_type || '?'}`);
      });

      // Resumo de tipos de página
      const pageTypes = {};
      pageViews.forEach(pv => {
        pageTypes[pv.page_type] = (pageTypes[pv.page_type] || 0) + 1;
      });

      console.log(`\n   📊 RESUMO:`);
      Object.entries(pageTypes)
        .sort((a, b) => b[1] - a[1])
        .forEach(([type, count]) => {
          console.log(`      ${type}: ${count} página(s)`);
        });
    } else {
      console.log('   Nenhuma página rastreada (sistema instalado recentemente)');
    }

    // 3. PRODUTOS VISUALIZADOS
    const produtosVisualizados = pageViews.filter(pv => pv.page_type === 'product' && pv.produto_nome);

    if (produtosVisualizados.length > 0) {
      console.log(`\n\n🛍️ PRODUTOS VISUALIZADOS (${produtosVisualizados.length}):`);
      console.log('─'.repeat(100));

      const produtosUnicos = {};
      produtosVisualizados.forEach(pv => {
        if (!produtosUnicos[pv.produto_nome]) {
          produtosUnicos[pv.produto_nome] = {
            count: 0,
            preco: pv.produto_preco,
            ultima_visualizacao: pv.created_at
          };
        }
        produtosUnicos[pv.produto_nome].count++;
        produtosUnicos[pv.produto_nome].ultima_visualizacao = pv.created_at;
      });

      Object.entries(produtosUnicos).forEach(([nome, data]) => {
        const preco = data.preco ? `R$ ${data.preco}` : 'N/A';
        const date = new Date(data.ultima_visualizacao).toLocaleString('pt-BR');
        console.log(`   • ${nome} - ${preco}`);
        console.log(`     Visualizações: ${data.count}x | Última: ${date}`);
      });
    }

    // 4. LEADS (Add to Cart, Formulário)
    const leadsRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=*&gtx_uid=eq.${gtx_uid}&order=created_at.desc`, {headers});
    const leads = await leadsRes.json();

    if (leads.length > 0) {
      console.log(`\n\n📝 EVENTOS DE CONVERSÃO (${leads.length}):`);
      console.log('─'.repeat(100));

      leads.forEach((lead, idx) => {
        const date = new Date(lead.created_at).toLocaleString('pt-BR');
        const produto = lead.produto_nome || 'N/A';
        const valor = lead.valor_produto ? `R$ ${lead.valor_produto}` : 'N/A';

        console.log(`   [${idx + 1}] ${lead.evento_tipo.toUpperCase()}`);
        console.log(`       Data: ${date}`);
        console.log(`       Produto: ${produto} - ${valor}`);
        console.log(`       Status: ${lead.status || 'N/A'}`);

        if (lead.nome || lead.email || lead.telefone) {
          console.log(`       📧 Contato:`);
          if (lead.nome) console.log(`          Nome: ${lead.nome}`);
          if (lead.email) console.log(`          Email: ${lead.email}`);
          if (lead.telefone) console.log(`          Telefone: ${lead.telefone}`);
        }
      });

      // Verificar abandono de carrinho
      const addToCart = leads.filter(l => l.evento_tipo === 'add_to_cart');
      const purchases = leads.filter(l => l.evento_tipo === 'purchase');

      if (addToCart.length > 0 && purchases.length === 0) {
        console.log(`\n   ⚠️  CARRINHO ABANDONADO`);
        console.log(`       Adicionou ${addToCart.length} produto(s) ao carrinho mas não comprou`);
        console.log(`       Última adição: ${new Date(addToCart[0].created_at).toLocaleString('pt-BR')}`);
      }
    }

    // 5. PURCHASES (Compras)
    const purchasesRes = await fetch(`${SUPABASE_URL}/rest/v1/purchases?select=*&gtx_uid=eq.${gtx_uid}&order=created_at.desc`, {headers});
    const purchases = await purchasesRes.json();

    if (purchases.length > 0) {
      console.log(`\n\n💰 COMPRAS REALIZADAS (${purchases.length}):`);
      console.log('─'.repeat(100));

      purchases.forEach((purchase, idx) => {
        const date = new Date(purchase.created_at).toLocaleString('pt-BR');

        console.log(`   [${idx + 1}] Pedido: ${purchase.order_id}`);
        console.log(`       Data: ${date}`);
        console.log(`       Total: R$ ${purchase.total}`);
        console.log(`       Status: ${purchase.financial_status || 'N/A'}`);

        if (purchase.nome || purchase.email) {
          console.log(`       Cliente: ${purchase.nome || 'N/A'} (${purchase.email || 'N/A'})`);
        }

        if (purchase.produtos) {
          console.log(`       Produtos:`);
          try {
            const produtos = typeof purchase.produtos === 'string' ? JSON.parse(purchase.produtos) : purchase.produtos;
            if (Array.isArray(produtos)) {
              produtos.forEach(p => {
                console.log(`          • ${p.name || p.title || 'Produto'} - Qtd: ${p.quantity || 1}`);
              });
            }
          } catch (e) {}
        }
      });

      // Calcular tempo até compra
      if (sessions.length > 0) {
        const primeiraVisita = new Date(sessions[sessions.length - 1].created_at);
        const primeiraCompra = new Date(purchases[purchases.length - 1].created_at);
        const diffMs = primeiraCompra - primeiraVisita;
        const diffMinutos = Math.round(diffMs / (1000 * 60));
        const diffHoras = Math.round(diffMinutos / 60);
        const diffDias = Math.round(diffHoras / 24);

        console.log(`\n   ⏱️  TEMPO ATÉ PRIMEIRA COMPRA:`);
        if (diffDias > 0) {
          console.log(`       ${diffDias} dia(s)`);
        } else if (diffHoras > 0) {
          console.log(`       ${diffHoras} hora(s)`);
        } else {
          console.log(`       ${diffMinutos} minuto(s)`);
        }
        console.log(`       ${pageViews.length} página(s) visitadas antes da compra`);
      }

      console.log(`\n   ✅ CLIENTE CONVERTIDO`);
    } else if (leads.length > 0) {
      // Tem leads mas não comprou
      const addToCart = leads.filter(l => l.evento_tipo === 'add_to_cart');
      const leadQualificado = leads.filter(l => l.evento_tipo === 'lead');

      if (addToCart.length > 0) {
        console.log(`\n\n🛒 STATUS: CARRINHO ABANDONADO`);
        console.log('─'.repeat(100));
        console.log(`   ⚠️  Usuário adicionou produtos ao carrinho mas não finalizou a compra`);
        console.log(`   📊 ${addToCart.length} produto(s) no carrinho`);
        console.log(`   ⏱️  Última adição: ${new Date(addToCart[0].created_at).toLocaleString('pt-BR')}`);

        if (leadQualificado.length > 0) {
          console.log(`   📧 Preencheu formulário: SIM (${leadQualificado[0].email})`);
        } else {
          console.log(`   📧 Preencheu formulário: NÃO`);
        }
      }
    } else {
      console.log(`\n\n📊 STATUS: APENAS NAVEGANDO`);
      console.log('─'.repeat(100));
      console.log(`   👀 Usuário navegou mas não interagiu com produtos`);
      console.log(`   💡 Potencial lead para remarketing`);
    }

    console.log('\n' + '═'.repeat(100));
  }

  // RESUMO FINAL
  console.log(`\n\n📊 RESUMO GERAL\n`);
  console.log('='.repeat(100));

  // Contar conversões
  const leadsRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=gtx_uid,evento_tipo`, {headers});
  const allLeads = await leadsRes.json();

  const purchasesRes = await fetch(`${SUPABASE_URL}/rest/v1/purchases?select=gtx_uid`, {headers});
  const allPurchases = await purchasesRes.json();

  const usuariosComAddToCart = new Set(allLeads.filter(l => l.evento_tipo === 'add_to_cart').map(l => l.gtx_uid));
  const usuariosComCompra = new Set(allPurchases.map(p => p.gtx_uid));
  const usuariosComCarrinhoAbandonado = new Set([...usuariosComAddToCart].filter(u => !usuariosComCompra.has(u)));

  console.log(`Total de usuários: ${uniqueUsers.length}`);
  console.log(`Compraram: ${usuariosComCompra.size} (${((usuariosComCompra.size/uniqueUsers.length)*100).toFixed(1)}%)`);
  console.log(`Carrinho abandonado: ${usuariosComCarrinhoAbandonado.size} (${((usuariosComCarrinhoAbandonado.size/uniqueUsers.length)*100).toFixed(1)}%)`);
  console.log(`Apenas navegando: ${uniqueUsers.length - usuariosComAddToCart.size} (${(((uniqueUsers.length - usuariosComAddToCart.size)/uniqueUsers.length)*100).toFixed(1)}%)`);

  console.log('\n' + '='.repeat(100));
}

consultarUsuarios().catch(console.error);
