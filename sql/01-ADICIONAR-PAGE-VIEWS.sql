-- ============================================
-- GTX - Adicionar Tabela de Page Views
-- ============================================
-- Rastreia CADA página que o usuário visita
-- Permite análise de jornada completa
-- ============================================

-- CRIAR TABELA PAGE_VIEWS
CREATE TABLE IF NOT EXISTS public.page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Identificação do Usuário
  gtx_uid TEXT NOT NULL,
  session_id TEXT NOT NULL,

  -- Dados da Página
  url TEXT NOT NULL,
  page_title TEXT,
  page_type TEXT, -- home, product, collection, cart, checkout, etc
  referrer TEXT,

  -- Produto (se for página de produto)
  produto_id TEXT,
  produto_nome TEXT,
  produto_preco DECIMAL(10,2),

  -- Coleção (se for página de coleção)
  collection_handle TEXT,
  collection_title TEXT,

  -- Dados de Tracking
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT, -- mobile, desktop, tablet
  browser TEXT,
  os TEXT,

  -- UTMs (persistidos da sessão)
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,

  -- Geolocalização
  pais TEXT,
  pais_codigo TEXT,
  estado TEXT,
  estado_codigo TEXT,
  cidade TEXT,

  -- Meta Ads
  fbp TEXT,
  fbc TEXT,
  gclid TEXT,

  -- Tempo na Página
  time_on_page INTEGER, -- segundos
  scroll_depth INTEGER, -- porcentagem de scroll (0-100)

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  page_loaded_at TIMESTAMPTZ DEFAULT NOW(),
  page_unloaded_at TIMESTAMPTZ
);

-- ÍNDICES para Performance
CREATE INDEX idx_page_views_gtx_uid ON public.page_views(gtx_uid);
CREATE INDEX idx_page_views_session_id ON public.page_views(session_id);
CREATE INDEX idx_page_views_created_at ON public.page_views(created_at DESC);
CREATE INDEX idx_page_views_page_type ON public.page_views(page_type);
CREATE INDEX idx_page_views_produto_id ON public.page_views(produto_id) WHERE produto_id IS NOT NULL;
CREATE INDEX idx_page_views_url ON public.page_views(url);
CREATE INDEX idx_page_views_cidade ON public.page_views(cidade);
CREATE INDEX idx_page_views_estado ON public.page_views(estado);
CREATE INDEX idx_page_views_utm_source ON public.page_views(utm_source) WHERE utm_source IS NOT NULL;
CREATE INDEX idx_page_views_device_type ON public.page_views(device_type);

-- RLS (Row Level Security)
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- POLICIES
CREATE POLICY "Permitir insert page_views anon"
  ON public.page_views FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Permitir select page_views anon"
  ON public.page_views FOR SELECT TO anon USING (true);

CREATE POLICY "Permitir update page_views anon"
  ON public.page_views FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Permitir tudo page_views service"
  ON public.page_views FOR ALL TO service_role USING (true) WITH CHECK (true);

-- TRIGGER para updated_at
CREATE TRIGGER update_page_views_updated_at
  BEFORE UPDATE ON public.page_views
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ADICIONAR COLUNAS em SESSIONS para contadores
ALTER TABLE public.sessions
  ADD COLUMN IF NOT EXISTS total_page_views INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS ultima_pagina_visitada TEXT,
  ADD COLUMN IF NOT EXISTS tempo_total_site INTEGER DEFAULT 0; -- segundos

-- FUNCTION: Incrementar contador de page views na sessão
CREATE OR REPLACE FUNCTION increment_session_page_views()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.sessions
  SET
    total_page_views = total_page_views + 1,
    ultima_pagina_visitada = NEW.url,
    updated_at = NOW()
  WHERE session_id = NEW.session_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- TRIGGER: Atualizar contador quando inserir page view
CREATE TRIGGER update_session_page_views
  AFTER INSERT ON public.page_views
  FOR EACH ROW
  EXECUTE FUNCTION increment_session_page_views();

-- ADICIONAR COLUNAS em LEADS para análise de jornada
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS total_visitas_antes_lead INTEGER,
  ADD COLUMN IF NOT EXISTS total_produtos_visualizados INTEGER,
  ADD COLUMN IF NOT EXISTS primeira_visita_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS tempo_ate_lead INTEGER; -- segundos desde primeira visita

-- ADICIONAR COLUNAS em PURCHASES para análise de jornada
ALTER TABLE public.purchases
  ADD COLUMN IF NOT EXISTS total_visitas_antes_compra INTEGER,
  ADD COLUMN IF NOT EXISTS total_produtos_visualizados INTEGER,
  ADD COLUMN IF NOT EXISTS primeira_visita_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS tempo_ate_compra INTEGER; -- segundos desde primeira visita

-- VERIFICAÇÃO
SELECT 'PAGE_VIEWS TABLE CRIADA! ✅' as status;

SELECT
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as num_columns
FROM information_schema.tables t
WHERE table_schema = 'public'
  AND table_name = 'page_views';

-- Ver novas colunas em sessions
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'sessions'
  AND column_name IN ('total_page_views', 'ultima_pagina_visitada', 'tempo_total_site')
ORDER BY ordinal_position;

-- Ver novas colunas em leads
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'leads'
  AND column_name IN ('total_visitas_antes_lead', 'total_produtos_visualizados', 'primeira_visita_at', 'tempo_ate_lead')
ORDER BY ordinal_position;

-- Ver novas colunas em purchases
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'purchases'
  AND column_name IN ('total_visitas_antes_compra', 'total_produtos_visualizados', 'primeira_visita_at', 'tempo_ate_compra')
ORDER BY ordinal_position;
