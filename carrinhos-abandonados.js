/**
 * Script para listar TODOS os carrinhos abandonados
 * Mostra usuários que adicionaram produtos mas não compraram
 */

const config = require('./config.js');
const SUPABASE_URL = config.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = config.SUPABASE_SERVICE_KEY;

const headers = {
  'apikey': SUPABASE_SERVICE_KEY,
  'Authorization': `Bearer ${SUPABASE_SERVICE_KEY}`
};

async function carrinhoAbandonados() {
  console.log('🛒 CARRINHOS ABANDONADOS\n');
  console.log('='.repeat(100));

  // Buscar todos os add_to_cart
  const addToCartRes = await fetch(`${SUPABASE_URL}/rest/v1/leads?select=*&evento_tipo=eq.add_to_cart&order=created_at.desc`, {headers});
  const addToCarts = await addToCartRes.json();

  // Buscar todas as compras
  const purchasesRes = await fetch(`${SUPABASE_URL}/rest/v1/purchases?select=gtx_uid,email`, {headers});
  const purchases = await purchasesRes.json();

  // GTX_UIDs que compraram
  const usuariosQueCompraram = new Set(purchases.map(p => p.gtx_uid));

  // Filtrar add_to_carts de usuários que NÃO compraram
  const carrinhos = {};

  addToCarts.forEach(atc => {
    if (!usuariosQueCompraram.has(atc.gtx_uid)) {
      if (!carrinhos[atc.gtx_uid]) {
        carrinhos[atc.gtx_uid] = {
          produtos: [],
          total: 0,
          ultima_adicao: atc.created_at,
          email: atc.email,
          nome: atc.nome,
          telefone: atc.telefone,
          cidade: atc.cidade,
          estado: atc.estado
        };
      }

      carrinhos[atc.gtx_uid].produtos.push({
        nome: atc.produto_nome,
        valor: atc.valor_produto || 0,
        quantidade: atc.quantidade || 1,
        data: atc.created_at
      });

      carrinhos[atc.gtx_uid].total += (atc.valor_produto || 0) * (atc.quantidade || 1);

      // Atualizar última adição
      if (new Date(atc.created_at) > new Date(carrinhos[atc.gtx_uid].ultima_adicao)) {
        carrinhos[atc.gtx_uid].ultima_adicao = atc.created_at;
      }
    }
  });

  const totalCarrinhos = Object.keys(carrinhos).length;
  let valorTotalAbandonado = 0;

  console.log(`\n📊 Total de carrinhos abandonados: ${totalCarrinhos}\n`);

  if (totalCarrinhos === 0) {
    console.log('✅ Nenhum carrinho abandonado! Todos os usuários que adicionaram produtos compraram.\n');
    console.log('='.repeat(100));
    return;
  }

  console.log('='.repeat(100));

  // Ordenar por valor total (maior primeiro)
  const carrinhosOrdenados = Object.entries(carrinhos)
    .sort((a, b) => b[1].total - a[1].total);

  carrinhosOrdenados.forEach(([gtx_uid, carrinho], idx) => {
    valorTotalAbandonado += carrinho.total;

    console.log(`\n\n🛒 CARRINHO #${idx + 1}`);
    console.log('─'.repeat(100));
    console.log(`GTX UID: ${gtx_uid}`);
    console.log(`Valor total: R$ ${carrinho.total.toFixed(2)}`);
    console.log(`Última adição: ${new Date(carrinho.ultima_adicao).toLocaleString('pt-BR')}`);

    // Calcular tempo desde última adição
    const agora = new Date();
    const ultimaAdicao = new Date(carrinho.ultima_adicao);
    const diffMs = agora - ultimaAdicao;
    const diffMinutos = Math.round(diffMs / (1000 * 60));
    const diffHoras = Math.round(diffMinutos / 60);
    const diffDias = Math.round(diffHoras / 24);

    if (diffDias > 0) {
      console.log(`Abandonado há: ${diffDias} dia(s)`);
    } else if (diffHoras > 0) {
      console.log(`Abandonado há: ${diffHoras} hora(s)`);
    } else {
      console.log(`Abandonado há: ${diffMinutos} minuto(s)`);
    }

    // Dados de contato
    if (carrinho.email || carrinho.nome || carrinho.telefone) {
      console.log(`\n📧 DADOS DE CONTATO:`);
      if (carrinho.nome) console.log(`   Nome: ${carrinho.nome}`);
      if (carrinho.email) console.log(`   Email: ${carrinho.email}`);
      if (carrinho.telefone) console.log(`   Telefone: ${carrinho.telefone}`);
    } else {
      console.log(`\n❌ SEM DADOS DE CONTATO (não preencheu formulário)`);
    }

    // Localização
    if (carrinho.cidade || carrinho.estado) {
      console.log(`📍 Localização: ${carrinho.cidade || '?'}, ${carrinho.estado || '?'}`);
    }

    // Produtos no carrinho
    console.log(`\n🛍️ PRODUTOS NO CARRINHO (${carrinho.produtos.length}):`);
    carrinho.produtos.forEach((produto, pIdx) => {
      const date = new Date(produto.data).toLocaleTimeString('pt-BR');
      console.log(`   [${pIdx + 1}] ${produto.nome}`);
      console.log(`       R$ ${produto.valor.toFixed(2)} x ${produto.quantidade} = R$ ${(produto.valor * produto.quantidade).toFixed(2)}`);
      console.log(`       Adicionado: ${date}`);
    });

    // Prioridade de recuperação
    let prioridade = 'BAIXA';
    let motivo = [];

    if (carrinho.total > 200) {
      prioridade = 'ALTA';
      motivo.push(`Valor alto (R$ ${carrinho.total.toFixed(2)})`);
    } else if (carrinho.total > 100) {
      prioridade = 'MÉDIA';
      motivo.push(`Valor médio (R$ ${carrinho.total.toFixed(2)})`);
    }

    if (carrinho.email) {
      motivo.push('Tem email para contato');
    }

    if (diffHoras < 24) {
      motivo.push('Abandonou recentemente');
    }

    console.log(`\n🎯 PRIORIDADE DE RECUPERAÇÃO: ${prioridade}`);
    if (motivo.length > 0) {
      console.log(`   Motivo: ${motivo.join(', ')}`);
    }

    console.log('\n' + '─'.repeat(100));
  });

  // RESUMO FINAL
  console.log(`\n\n📊 RESUMO DE CARRINHOS ABANDONADOS\n`);
  console.log('='.repeat(100));
  console.log(`Total de carrinhos: ${totalCarrinhos}`);
  console.log(`Valor total abandonado: R$ ${valorTotalAbandonado.toFixed(2)}`);
  console.log(`Ticket médio: R$ ${(valorTotalAbandonado / totalCarrinhos).toFixed(2)}`);

  // Carrinhos com email
  const carrinhosComEmail = carrinhosOrdenados.filter(([_, c]) => c.email).length;
  console.log(`\nCarrinhos com email: ${carrinhosComEmail} (${((carrinhosComEmail/totalCarrinhos)*100).toFixed(1)}%)`);
  console.log(`Carrinhos sem email: ${totalCarrinhos - carrinhosComEmail} (${(((totalCarrinhos - carrinhosComEmail)/totalCarrinhos)*100).toFixed(1)}%)`);

  // Carrinhos por tempo de abandono
  const carrinhosRecentes = carrinhosOrdenados.filter(([_, c]) => {
    const diff = new Date() - new Date(c.ultima_adicao);
    return diff < 24 * 60 * 60 * 1000; // 24 horas
  }).length;

  const carrinhos1a7dias = carrinhosOrdenados.filter(([_, c]) => {
    const diff = new Date() - new Date(c.ultima_adicao);
    return diff >= 24 * 60 * 60 * 1000 && diff < 7 * 24 * 60 * 60 * 1000;
  }).length;

  const carrinhosAntigos = totalCarrinhos - carrinhosRecentes - carrinhos1a7dias;

  console.log(`\nPor tempo de abandono:`);
  console.log(`   Últimas 24h: ${carrinhosRecentes}`);
  console.log(`   1-7 dias: ${carrinhos1a7dias}`);
  console.log(`   Mais de 7 dias: ${carrinhosAntigos}`);

  // Produtos mais abandonados
  console.log(`\n\n🛍️ PRODUTOS MAIS ABANDONADOS\n`);
  console.log('─'.repeat(100));

  const produtosAbandonados = {};
  carrinhosOrdenados.forEach(([_, carrinho]) => {
    carrinho.produtos.forEach(produto => {
      if (!produtosAbandonados[produto.nome]) {
        produtosAbandonados[produto.nome] = {
          count: 0,
          valor_total: 0
        };
      }
      produtosAbandonados[produto.nome].count++;
      produtosAbandonados[produto.nome].valor_total += produto.valor * produto.quantidade;
    });
  });

  const topProdutosAbandonados = Object.entries(produtosAbandonados)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 10);

  topProdutosAbandonados.forEach(([nome, data], idx) => {
    console.log(`[${idx + 1}] ${nome}`);
    console.log(`    Abandonado ${data.count}x | Valor total: R$ ${data.valor_total.toFixed(2)}`);
  });

  // AÇÕES RECOMENDADAS
  console.log(`\n\n💡 AÇÕES RECOMENDADAS\n`);
  console.log('='.repeat(100));

  const carrinhosAltaPrioridade = carrinhosOrdenados.filter(([_, c]) => c.total > 200 && c.email).length;
  const carrinhosMediaPrioridade = carrinhosOrdenados.filter(([_, c]) => c.total > 100 && c.total <= 200 && c.email).length;

  if (carrinhosAltaPrioridade > 0) {
    console.log(`🔥 URGENTE: ${carrinhosAltaPrioridade} carrinhos de ALTA PRIORIDADE`);
    console.log(`   • Valor > R$ 200`);
    console.log(`   • Tem email para contato`);
    console.log(`   • Ação: Enviar email personalizado com desconto de 10-15%`);
  }

  if (carrinhosMediaPrioridade > 0) {
    console.log(`\n⚠️  ${carrinhosMediaPrioridade} carrinhos de MÉDIA PRIORIDADE`);
    console.log(`   • Valor R$ 100-200`);
    console.log(`   • Tem email para contato`);
    console.log(`   • Ação: Enviar lembrete + frete grátis`);
  }

  if (carrinhosRecentes > 0) {
    console.log(`\n⏰ ${carrinhosRecentes} carrinhos abandonados nas últimas 24h`);
    console.log(`   • Ainda "quente"`);
    console.log(`   • Ação: Remarketing no Meta Ads imediatamente`);
  }

  const carrinhosSemEmail = totalCarrinhos - carrinhosComEmail;
  if (carrinhosSemEmail > 0) {
    console.log(`\n📧 ${carrinhosSemEmail} carrinhos SEM email`);
    console.log(`   • Não preencheram formulário`);
    console.log(`   • Ação: Remarketing no Meta Ads (usando GTX_UID)`);
  }

  console.log('\n' + '='.repeat(100));
}

carrinhoAbandonados().catch(console.error);
