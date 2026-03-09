-- ============================================
-- GTX - Queries de Verificação
-- Execute depois de criar todas as tabelas
-- ============================================

-- 1. Verificar se tabelas foram criadas
SELECT
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as num_columns
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_name IN ('sessions', 'leads', 'purchases')
ORDER BY table_name;

-- Resultado esperado:
-- leads      | 32
-- purchases  | 35
-- sessions   | 21

-- ============================================

-- 2. Verificar índices criados
SELECT
  tablename,
  indexname,
  indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('sessions', 'leads', 'purchases')
ORDER BY tablename, indexname;

-- ============================================

-- 3. Verificar RLS habilitado
SELECT
  tablename,
  rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('sessions', 'leads', 'purchases');

-- Resultado esperado: rowsecurity = true para todas

-- ============================================

-- 4. Verificar policies criadas
SELECT
  schemaname,
  tablename,
  policyname,
  roles,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('sessions', 'leads', 'purchases')
ORDER BY tablename, policyname;

-- ============================================

-- 5. Verificar triggers criados
SELECT
  trigger_name,
  event_object_table,
  action_statement
FROM information_schema.triggers
WHERE event_object_schema = 'public'
  AND event_object_table IN ('sessions', 'leads', 'purchases')
ORDER BY event_object_table, trigger_name;

-- ============================================

-- 6. Testar insert em sessions (deve funcionar)
INSERT INTO public.sessions (
  session_id,
  gtx_uid,
  ip_address,
  url_origem
) VALUES (
  'test_sess_' || NOW()::TEXT,
  'test_gtx_' || NOW()::TEXT,
  '127.0.0.1',
  'https://test.myshopify.com'
);

-- Verificar se inseriu
SELECT * FROM public.sessions ORDER BY created_at DESC LIMIT 1;

-- Deletar teste
DELETE FROM public.sessions WHERE gtx_uid LIKE 'test_gtx_%';

-- ============================================

-- 7. Resumo final
SELECT
  'Tabelas criadas' as status,
  COUNT(*) as total
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('sessions', 'leads', 'purchases')

UNION ALL

SELECT
  'Índices criados' as status,
  COUNT(*) as total
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename IN ('sessions', 'leads', 'purchases')

UNION ALL

SELECT
  'Policies criadas' as status,
  COUNT(*) as total
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN ('sessions', 'leads', 'purchases')

UNION ALL

SELECT
  'Triggers criados' as status,
  COUNT(*) as total
FROM information_schema.triggers
WHERE event_object_schema = 'public'
  AND event_object_table IN ('sessions', 'leads', 'purchases');
