-- ============================================
-- GTX - Banco de Dados Shopify Tracking
-- Loja: DESHS (9n1yn3-cw.myshopify.com)
-- Supabase: xxdljaqqczbckxgygvzi
-- ============================================

-- TABELA 1: SESSIONS (Page Views, Visitantes)
-- ============================================

CREATE TABLE IF NOT EXISTS public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  gtx_uid TEXT NOT NULL,

  -- Dados de tracking
  ip_address TEXT,
  user_agent TEXT,
  fbp TEXT,
  fbc TEXT,
  gclid TEXT,

  -- UTMs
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

  -- Página visitada
  url_origem TEXT,
  page_title TEXT,
  referrer TEXT,

  -- Conversão
  converteu BOOLEAN DEFAULT FALSE,
  lead_id UUID,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.sessions IS 'Registra cada visita/sessão na loja';
COMMENT ON COLUMN public.sessions.session_id IS 'ID único da sessão (sessionStorage)';
COMMENT ON COLUMN public.sessions.gtx_uid IS 'ID único do usuário (cookie 365 dias)';
COMMENT ON COLUMN public.sessions.converteu IS 'TRUE se a sessão gerou uma conversão (lead/venda)';

-- ============================================
-- TABELA 2: LEADS (Add to Cart, Checkout Iniciado)
-- ============================================

CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Identificação
  gtx_uid TEXT,
  session_id TEXT,

  -- Dados pessoais (preenchidos no checkout)
  nome TEXT,
  email TEXT,
  telefone TEXT,

  -- Dados do produto/pedido
  produto_id TEXT,
  produto_nome TEXT,
  produto_variante TEXT,
  quantidade INTEGER,
  valor_produto DECIMAL(10,2),

  -- Tipo de evento e-commerce
  evento_tipo TEXT, -- 'add_to_cart', 'initiate_checkout', 'add_payment_info'

  -- Tracking
  ip_address TEXT,
  user_agent TEXT,
  fbp TEXT,
  fbc TEXT,
  gclid TEXT,
  event_id TEXT UNIQUE,

  -- UTMs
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

  -- URL
  url_origem TEXT,

  -- Status
  status TEXT DEFAULT 'novo', -- 'novo', 'checkout_iniciado', 'pagamento_adicionado', 'abandonado', 'convertido'

  -- Envio para plataformas
  enviado_meta_lead BOOLEAN DEFAULT FALSE,
  enviado_meta_atc BOOLEAN DEFAULT FALSE,
  enviado_meta_ic BOOLEAN DEFAULT FALSE,
  enviado_meta_api BOOLEAN DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

COMMENT ON TABLE public.leads IS 'Eventos de e-commerce: Add to Cart, Initiate Checkout';
COMMENT ON COLUMN public.leads.evento_tipo IS 'Tipo: add_to_cart, initiate_checkout, add_payment_info';
COMMENT ON COLUMN public.leads.enviado_meta_atc IS 'AddToCart enviado para Meta CAPI';
COMMENT ON COLUMN public.leads.enviado_meta_ic IS 'InitiateCheckout enviado para Meta CAPI';

-- ============================================
-- TABELA 3: PURCHASES (Vendas Confirmadas)
-- ============================================

CREATE TABLE IF NOT EXISTS public.purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Identificação
  gtx_uid TEXT,
  session_id TEXT,
  lead_id UUID REFERENCES public.leads(id),

  -- Dados do cliente
  nome TEXT,
  email TEXT,
  telefone TEXT,

  -- Dados do pedido Shopify
  order_id TEXT UNIQUE NOT NULL, -- ID do pedido Shopify
  order_number TEXT, -- Número do pedido (#1001)
  order_name TEXT, -- Nome do pedido

  -- Produtos (JSON com array de produtos)
  produtos JSONB,

  -- Valores
  subtotal DECIMAL(10,2),
  desconto DECIMAL(10,2) DEFAULT 0,
  frete DECIMAL(10,2) DEFAULT 0,
  impostos DECIMAL(10,2) DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,

  -- Tracking
  ip_address TEXT,
  user_agent TEXT,
  fbp TEXT,
  fbc TEXT,
  gclid TEXT,
  event_id TEXT UNIQUE,

  -- UTMs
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

  -- URL
  url_origem TEXT,

  -- Status do pedido Shopify
  financial_status TEXT, -- 'pending', 'paid', 'refunded'
  fulfillment_status TEXT, -- 'fulfilled', 'partial', null

  -- Envio para plataformas
  enviado_meta_purchase BOOLEAN DEFAULT FALSE,
  enviado_google_purchase BOOLEAN DEFAULT FALSE,

  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  order_created_at TIMESTAMPTZ
);

COMMENT ON TABLE public.purchases IS 'Vendas confirmadas recebidas via webhook Shopify';
COMMENT ON COLUMN public.purchases.order_id IS 'ID único do pedido Shopify';
COMMENT ON COLUMN public.purchases.produtos IS 'Array JSON com produtos do pedido';
COMMENT ON COLUMN public.purchases.enviado_meta_purchase IS 'Purchase enviado para Meta CAPI';
