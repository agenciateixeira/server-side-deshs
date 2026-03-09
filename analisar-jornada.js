/**
 * Script para analisar jornada completa do usuário
 * Mostra quantas visitas antes da primeira compra, padrões de navegação, etc.
 */

const config = require('./config.js');
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = config.SUPABASE_SERVICE_KEY;

async function analisarJornada() {
  console.log('🎯 ANÁLISE DE JORNADA DO USUÁRIO\n');
  console.log('='.repeat(80));

  const headers = {
    'apikey': SUPABASE_SERVICE_KEY,
    'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
  };

  // 1. Total de Page Views
  console.log('\n📊 RESUMO GERAL DE NAVEGAÇÃO');
  console.log('-'.repeat(80));

  const pageViewsRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=gtx_uid,page_type,device_type,created_at`, {headers});
  const pageViews = await pageViewsRes.json();

  const totalPageViews = pageViews.length;
  const uniqueUsers = new Set(pageViews.map(pv => pv.gtx_uid)).size;
  const avgPageViewsPerUser = (totalPageViews / uniqueUsers).toFixed(1);

  console.log(`Total de Page Views: ${totalPageViews}`);
  console.log(`Usuários Únicos: ${uniqueUsers}`);
  console.log(`Média de páginas por usuário: ${avgPageViewsPerUser}`);

  // 2. Páginas mais visitadas
  console.log('\n\n📄 PÁGINAS MAIS VISITADAS');
  console.log('-'.repeat(80));

  const pageTypes = {};
  pageViews.forEach(pv => {
    pageTypes[pv.page_type] = (pageTypes[pv.page_type] || 0) + 1;
  });

  Object.entries(pageTypes)
    .sort((a, b) => b[1] - a[1])
    .forEach(([type, count]) => {
      const percent = ((count / totalPageViews) * 100).toFixed(1);
      console.log(`  ${type.padEnd(15)} ${count.toString().padStart(5)} visitas (${percent}%)`);
    });

  // 3. Dispositivos
  console.log('\n\n📱 DISPOSITIVOS');
  console.log('-'.repeat(80));

  const devices = {};
  pageViews.forEach(pv => {
    devices[pv.device_type] = (devices[pv.device_type] || 0) + 1;
  });

  Object.entries(devices)
    .sort((a, b) => b[1] - a[1])
    .forEach(([device, count]) => {
      const percent = ((count / totalPageViews) * 100).toFixed(1);
      console.log(`  ${device.padEnd(10)} ${count.toString().padStart(5)} visitas (${percent}%)`);
    });

  // 4. Usuários mais ativos
  console.log('\n\n👥 USUÁRIOS MAIS ATIVOS (Top 10)');
  console.log('-'.repeat(80));

  const userActivity = {};
  pageViews.forEach(pv => {
    userActivity[pv.gtx_uid] = (userActivity[pv.gtx_uid] || 0) + 1;
  });

  const topUsers = Object.entries(userActivity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  topUsers.forEach(([uid, count], i) => {
    console.log(`  [${i + 1}] ${uid}: ${count} páginas visitadas`);
  });

  // 5. Produtos mais visualizados
  console.log('\n\n🛍️ PRODUTOS MAIS VISUALIZADOS');
  console.log('-'.repeat(80));

  const productViewsRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=produto_id,produto_nome,produto_preco&page_type=eq.product&produto_nome=not.is.null`, {headers});
  const productViews = await productViewsRes.json();

  const produtoCount = {};
  productViews.forEach(pv => {
    const key = pv.produto_nome;
    if (!produtoCount[key]) {
      produtoCount[key] = {
        count: 0,
        preco: pv.produto_preco
      };
    }
    produtoCount[key].count++;
  });

  const topProducts = Object.entries(produtoCount)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10);

  if (topProducts.length > 0) {
    topProducts.forEach(([nome, data], i) => {
      console.log(`  [${i + 1}] ${nome}: ${data.count} visualizações (R$ ${data.preco || 'N/A'})`);
    });
  } else {
    console.log('  Nenhum produto visualizado ainda');
  }

  // 6. Análise de jornada típica
  console.log('\n\n🗺️ JORNADA TÍPICA DO USUÁRIO');
  console.log('-'.repeat(80));

  // Pegar usuários com mais de 3 page views
  const activeUsers = Object.entries(userActivity).filter(([_, count]) => count >= 3);

  if (activeUsers.length > 0) {
    console.log(`Analisando ${activeUsers.length} usuários com 3+ page views...\n`);

    for (let i = 0; i < Math.min(5, activeUsers.length); i++) {
      const [uid, totalPages] = activeUsers[i];

      // Buscar page views deste usuário
      const userPagesRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=page_type,page_title,created_at,time_on_page&gtx_uid=eq.${uid}&order=created_at.asc`, {headers});
      const userPages = await userPagesRes.json();

      console.log(`[${i + 1}] Usuário: ${uid.slice(0, 20)}...`);
      console.log(`    Total de páginas: ${totalPages}`);

      userPages.forEach((page, idx) => {
        const time = page.time_on_page ? `${page.time_on_page}s` : '-';
        const date = new Date(page.created_at).toLocaleTimeString('pt-BR');
        console.log(`    ${idx + 1}. [${date}] ${page.page_type} (${time})`);
      });

      console.log('');
    }
  } else {
    console.log('  Ainda não há usuários com jornadas significativas');
  }

  // 7. Tempo médio por tipo de página
  console.log('\n📊 TEMPO MÉDIO POR TIPO DE PÁGINA');
  console.log('-'.repeat(80));

  const timeByPageType = {};
  pageViews.forEach(pv => {
    const userPageRes = pageViews.find(p => p.gtx_uid === pv.gtx_uid);
    // Esta consulta precisa buscar time_on_page do banco
  });

  const pageViewsWithTimeRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=page_type,time_on_page&time_on_page=not.is.null`, {headers});
  const pageViewsWithTime = await pageViewsWithTimeRes.json();

  const timeStats = {};
  pageViewsWithTime.forEach(pv => {
    if (!timeStats[pv.page_type]) {
      timeStats[pv.page_type] = {
        total: 0,
        count: 0
      };
    }
    timeStats[pv.page_type].total += pv.time_on_page;
    timeStats[pv.page_type].count++;
  });

  if (Object.keys(timeStats).length > 0) {
    Object.entries(timeStats)
      .sort((a, b) => (b[1].total / b[1].count) - (a[1].total / a[1].count))
      .forEach(([type, data]) => {
        const avg = Math.round(data.total / data.count);
        console.log(`  ${type.padEnd(15)} ${avg}s de média (${data.count} páginas)`);
      });
  } else {
    console.log('  Dados de tempo ainda não disponíveis (aguardando usuários saírem das páginas)');
  }

  // 8. Usuários que compraram
  console.log('\n\n💰 ANÁLISE: VISITAS ATÉ A PRIMEIRA COMPRA');
  console.log('-'.repeat(80));

  const purchasesRes = await fetch(`${SUPABASE_URL}/rest/v1/purchases?select=gtx_uid,email,order_id,total,created_at`, {headers});
  const purchases = await purchasesRes.json();

  if (purchases.length > 0) {
    console.log(`Total de compras: ${purchases.length}\n`);

    for (let i = 0; i < Math.min(5, purchases.length); i++) {
      const purchase = purchases[i];

      // Buscar page views deste usuário antes da compra
      const userPagesRes = await fetch(`${SUPABASE_URL}/rest/v1/page_views?select=id,page_type,created_at&gtx_uid=eq.${purchase.gtx_uid}&created_at=lt.${purchase.created_at}&order=created_at.asc`, {headers});
      const userPagesBefore = await userPagesRes.json();

      console.log(`[${i + 1}] Pedido: ${purchase.order_id} - R$ ${purchase.total}`);
      console.log(`    Email: ${purchase.email}`);
      console.log(`    Page views antes da compra: ${userPagesBefore.length}`);

      if (userPagesBefore.length > 0) {
        const firstVisit = new Date(userPagesBefore[0].created_at);
        const purchaseDate = new Date(purchase.created_at);
        const daysDiff = Math.round((purchaseDate - firstVisit) / (1000 * 60 * 60 * 24));

        console.log(`    Tempo até comprar: ${daysDiff} dia(s)`);
        console.log(`    Jornada:`);

        userPagesBefore.slice(0, 10).forEach((page, idx) => {
          console.log(`      ${idx + 1}. ${page.page_type}`);
        });

        if (userPagesBefore.length > 10) {
          console.log(`      ... e mais ${userPagesBefore.length - 10} páginas`);
        }
      }

      console.log('');
    }
  } else {
    console.log('  Nenhuma compra registrada ainda');
    console.log('  💡 Configure webhook para capturar purchases');
  }

  console.log('\n' + '='.repeat(80));
}

analisarJornada().catch(console.error);
