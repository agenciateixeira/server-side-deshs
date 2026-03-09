-- ============================================
-- GTX - Row Level Security (RLS) e Policies
-- ============================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLICIES PARA ANON (Frontend Shopify)
-- ============================================

-- SESSIONS
CREATE POLICY "Permitir insert sessions anon"
ON public.sessions FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Permitir select sessions anon"
ON public.sessions FOR SELECT
TO anon
USING (true);

CREATE POLICY "Permitir update sessions anon"
ON public.sessions FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

-- LEADS
CREATE POLICY "Permitir insert leads anon"
ON public.leads FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Permitir select leads anon"
ON public.leads FOR SELECT
TO anon
USING (true);

CREATE POLICY "Permitir update leads anon"
ON public.leads FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

-- PURCHASES
CREATE POLICY "Permitir insert purchases anon"
ON public.purchases FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Permitir select purchases anon"
ON public.purchases FOR SELECT
TO anon
USING (true);

CREATE POLICY "Permitir update purchases anon"
ON public.purchases FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

-- ============================================
-- POLICIES PARA SERVICE_ROLE (Scripts Node.js)
-- ============================================

CREATE POLICY "Permitir tudo sessions service"
ON public.sessions FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Permitir tudo leads service"
ON public.leads FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

CREATE POLICY "Permitir tudo purchases service"
ON public.purchases FOR ALL
TO service_role
USING (true)
WITH CHECK (true);
