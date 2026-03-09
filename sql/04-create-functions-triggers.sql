-- ============================================
-- GTX - Functions e Triggers
-- ============================================

-- Function: Atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers para atualizar updated_at em todas as tabelas
CREATE TRIGGER update_sessions_updated_at
BEFORE UPDATE ON public.sessions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at
BEFORE UPDATE ON public.leads
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_purchases_updated_at
BEFORE UPDATE ON public.purchases
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Function: Marcar sessão como convertida
-- ============================================

CREATE OR REPLACE FUNCTION mark_session_converted()
RETURNS TRIGGER AS $$
BEGIN
  -- Quando um lead é criado, marca a sessão como convertida
  IF NEW.session_id IS NOT NULL THEN
    UPDATE public.sessions
    SET
      converteu = true,
      lead_id = NEW.id,
      updated_at = NOW()
    WHERE session_id = NEW.session_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER mark_session_on_lead_insert
AFTER INSERT ON public.leads
FOR EACH ROW
EXECUTE FUNCTION mark_session_converted();

-- ============================================
-- Function: Atualizar status do lead quando vira purchase
-- ============================================

CREATE OR REPLACE FUNCTION mark_lead_as_converted()
RETURNS TRIGGER AS $$
BEGIN
  -- Quando um purchase é criado, marca o lead como convertido
  IF NEW.email IS NOT NULL THEN
    UPDATE public.leads
    SET
      status = 'convertido',
      updated_at = NOW()
    WHERE email = NEW.email
      AND status != 'convertido';
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER mark_lead_on_purchase_insert
AFTER INSERT ON public.purchases
FOR EACH ROW
EXECUTE FUNCTION mark_lead_as_converted();
