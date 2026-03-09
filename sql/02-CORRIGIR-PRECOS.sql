-- ============================================
-- GTX - Corrigir Preços (Dividir por 100)
-- ============================================
-- Execute este SQL no Supabase para corrigir
-- preços que estão em centavos
-- ============================================

-- VER QUANTOS REGISTROS SERÃO AFETADOS
-- ============================================

SELECT 'ANTES DA CORREÇÃO' as status;

-- Ver leads com preço errado
SELECT
  'leads' as tabela,
  COUNT(*) as registros_com_erro,
  SUM(valor_produto) as total_errado,
  SUM(valor_produto / 100) as total_correto
FROM leads
WHERE valor_produto > 1000;

-- Ver page_views com preço errado
SELECT
  'page_views' as tabela,
  COUNT(*) as registros_com_erro,
  SUM(produto_preco) as total_errado,
  SUM(produto_preco / 100) as total_correto
FROM page_views
WHERE produto_preco > 1000;

-- ============================================
-- CORRIGIR LEADS
-- ============================================

UPDATE leads
SET valor_produto = valor_produto / 100
WHERE valor_produto > 1000;

-- ============================================
-- CORRIGIR PAGE_VIEWS
-- ============================================

UPDATE page_views
SET produto_preco = produto_preco / 100
WHERE produto_preco > 1000;

-- ============================================
-- VERIFICAÇÃO FINAL
-- ============================================

SELECT 'APÓS A CORREÇÃO' as status;

-- Verificar se ainda há preços errados em leads
SELECT
  'leads' as tabela,
  COUNT(*) as registros_com_erro
FROM leads
WHERE valor_produto > 1000;

-- Verificar se ainda há preços errados em page_views
SELECT
  'page_views' as tabela,
  COUNT(*) as registros_com_erro
FROM page_views
WHERE produto_preco > 1000;

-- ============================================
-- EXEMPLO DE DADOS CORRIGIDOS
-- ============================================

SELECT 'EXEMPLO: Últimos 5 leads' as info;

SELECT
  produto_nome,
  valor_produto,
  quantidade,
  (valor_produto * quantidade) as total,
  created_at
FROM leads
ORDER BY created_at DESC
LIMIT 5;

-- ============================================
-- RESULTADO ESPERADO
-- ============================================

-- Ambas as queries de verificação devem retornar:
-- registros_com_erro | 0
--
-- Se retornar 0, os preços foram corrigidos com sucesso!
