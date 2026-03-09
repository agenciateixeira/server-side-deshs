-- ============================================
-- GTX - Índices para Performance
-- ============================================

-- SESSIONS
CREATE INDEX IF NOT EXISTS idx_sessions_gtx_uid ON public.sessions(gtx_uid);
CREATE INDEX IF NOT EXISTS idx_sessions_session_id ON public.sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_sessions_created_at ON public.sessions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_converteu ON public.sessions(converteu);
CREATE INDEX IF NOT EXISTS idx_sessions_cidade ON public.sessions(cidade);
CREATE INDEX IF NOT EXISTS idx_sessions_estado ON public.sessions(estado);

-- LEADS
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

-- PURCHASES
CREATE INDEX IF NOT EXISTS idx_purchases_order_id ON public.purchases(order_id);
CREATE INDEX IF NOT EXISTS idx_purchases_email ON public.purchases(email);
CREATE INDEX IF NOT EXISTS idx_purchases_created_at ON public.purchases(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_purchases_enviado_meta ON public.purchases(enviado_meta_purchase);
CREATE INDEX IF NOT EXISTS idx_purchases_cidade ON public.purchases(cidade);
CREATE INDEX IF NOT EXISTS idx_purchases_estado ON public.purchases(estado);
CREATE INDEX IF NOT EXISTS idx_purchases_financial_status ON public.purchases(financial_status);
CREATE INDEX IF NOT EXISTS idx_purchases_order_created_at ON public.purchases(order_created_at DESC);
