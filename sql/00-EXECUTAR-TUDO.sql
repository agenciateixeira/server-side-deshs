-- ============================================
-- GTX - Setup Completo Supabase para Shopify DESHS
-- ============================================
-- Execute TUDO de uma vez no Supabase SQL Editor
-- ============================================

-- PARTE 1: CRIAR TABELAS
-- ============================================

CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  gtx_uid TEXT NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  fbp TEXT,
  fbc TEXT,
  gclid TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  pais TEXT,
  pais_codigo TEXT,
  estado TEXT,
  estado_codigo TEXT,
  cidade TEXT,
  url_origem TEXT,
  page_title TEXT,
  referrer TEXT,
  converteu BOOLEAN DEFAULT FALSE,
  lead_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gtx_uid TEXT,
  session_id TEXT,
  nome TEXT,
  email TEXT,
  telefone TEXT,
  produto_id TEXT,
  produto_nome TEXT,
  produto_variante TEXT,
  quantidade INTEGER,
  valor_produto DECIMAL(10,2),
  evento_tipo TEXT,
  ip_address TEXT,
  user_agent TEXT,
  fbp TEXT,
  fbc TEXT,
  gclid TEXT,
  event_id TEXT UNIQUE,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  pais TEXT,
  pais_codigo TEXT,
  estado TEXT,
  estado_codigo TEXT,
  cidade TEXT,
  url_origem TEXT,
  status TEXT DEFAULT 'novo',
  enviado_meta_lead BOOLEAN DEFAULT FALSE,
  enviado_meta_atc BOOLEAN DEFAULT FALSE,
  enviado_meta_ic BOOLEAN DEFAULT FALSE,
  enviado_meta_api BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gtx_uid TEXT,
  session_id TEXT,
  lead_id UUID REFERENCES public.leads(id),
  nome TEXT,
  email TEXT,
  telefone TEXT,
  order_id TEXT UNIQUE NOT NULL,
  order_number TEXT,
  order_name TEXT,
  produtos JSONB,
  subtotal DECIMAL(10,2),
  desconto DECIMAL(10,2) DEFAULT 0,
  frete DECIMAL(10,2) DEFAULT 0,
  impostos DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  ip_address TEXT,
  user_agent TEXT,
  fbp TEXT,
  fbc TEXT,
  gclid TEXT,
  event_id TEXT UNIQUE,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  pais TEXT,
  pais_codigo TEXT,
  estado TEXT,
  estado_codigo TEXT,
  cidade TEXT,
  url_origem TEXT,
  financial_status TEXT,
  fulfillment_status TEXT,
  enviado_meta_purchase BOOLEAN DEFAULT FALSE,
  enviado_google_purchase BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  order_created_at TIMESTAMPTZ
);

-- PARTE 2: CRIAR ÍNDICES
-- ============================================

CREATE INDEX IF NOT EXISTS idx_sessions_gtx_uid ON public.sessions(gtx_uid);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON public.sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON public.sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_converteu ON public.sessions(converteu);
CREATE INDEX IF NOT EXISTS idx_sessions_cidade ON public.sessions(cidade);
CREATE INDEX IF NOT EXISTS idx_sessions_estado ON public.sessions(estado);

CREATE INDEX IF NOT EXISTS idx_leads_gtx_uid ON public.leads(gtx_uid);
CREATE INDEX IF NOT EXISTS idx_leads_session_id ON public.leads(session_id);
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_evento_tipo ON public.leads(evento_tipo);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON public.leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_cidade ON public.leads(cidade);
CREATE INDEX IF NOT EXISTS idx_leads_estado ON public.leads(estado);
CREATE INDEX IF NOT EXISTS idx_leads_produto_nome ON public.leads(produto_nome);
CREATE INDEX IF NOT EXISTS idx_leads_enviado_meta_atc ON public.leads(enviado_meta_atc) WHERE evento_tipo = 'add_to_cart';
CREATE INDEX IF NOT EXISTS idx_leads_enviado_meta_ic ON public.leads(enviado_meta_ic) WHERE evento_tipo = 'initiate_checkout';

CREATE INDEX IF NOT EXISTS idx_purchases_order_id ON public.purchases(order_id);
CREATE INDEX IF NOT EXISTS idx_purchases_email ON public.purchases(email);
CREATE INDEX IF NOT EXISTS idx_purchases_created_at ON public.purchases(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_purchases_enviado_meta ON public.purchases(enviado_meta_purchase);
CREATE INDEX IF NOT EXISTS idx_purchases_cidade ON public.purchases(cidade);
CREATE INDEX IF NOT EXISTS idx_purchases_estado ON public.purchases(estado);
CREATE INDEX IF NOT EXISTS idx_purchases_financial_status ON public.purchases(financial_status);
CREATE INDEX IF NOT EXISTS idx_purchases_order_created_at ON public.purchases(order_created_at DESC);

-- PARTE 3: HABILITAR RLS
-- ============================================

ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

-- PARTE 4: CRIAR POLICIES
-- ============================================

-- Sessions
CREATE POLICY "Permitir insert sessions anon" ON public.sessions FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Permitir select sessions anon" ON public.sessions FOR SELECT TO anon USING (true);
CREATE POLICY "Permitir update sessions anon" ON public.sessions FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo sessions service" ON public.sessions FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Leads
CREATE POLICY "Permitir insert leads anon" ON public.leads FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Permitir select leads anon" ON public.leads FOR SELECT TO anon USING (true);
CREATE POLICY "Permitir update leads anon" ON public.leads FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo leads service" ON public.leads FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Purchases
CREATE POLICY "Permitir insert purchases anon" ON public.purchases FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Permitir select purchases anon" ON public.purchases FOR SELECT TO anon USING (true);
CREATE POLICY "Permitir update purchases anon" ON public.purchases FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Permitir tudo purchases service" ON public.purchases FOR ALL TO service_role USING (true) WITH CHECK (true);

-- PARTE 5: CRIAR FUNCTIONS E TRIGGERS
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_sessions_updated_at BEFORE UPDATE ON public.sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON public.leads FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchases_updated_at BEFORE UPDATE ON public.purchases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION mark_session_converted()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.session_id IS NOT NULL THEN
    UPDATE public.sessions SET converteu = true, lead_id = NEW.id, updated_at = NOW() WHERE session_id = NEW.session_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER mark_session_on_lead_insert AFTER INSERT ON public.leads FOR EACH ROW EXECUTE FUNCTION mark_session_converted();

CREATE OR REPLACE FUNCTION mark_lead_as_converted()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.email IS NOT NULL THEN
    UPDATE public.leads SET status = 'convertido', updated_at = NOW() WHERE email = NEW.email AND status != 'convertido';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER mark_lead_on_purchase_insert AFTER INSERT ON public.purchases FOR EACH ROW EXECUTE FUNCTION mark_lead_as_converted();

-- PARTE 6: VERIFICAÇÃO
-- ============================================

SELECT 'SETUP COMPLETO! ✅' as status;

SELECT
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as num_columns
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_name IN ('sessions', 'leads', 'purchases')
ORDER BY table_name;
