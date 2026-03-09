# 🔔 Webhook Shopify → Supabase

Webhook serverless para capturar compras do Shopify e salvar no Supabase automaticamente.

## 🚀 Deploy Rápido

```bash
# Instalar Vercel CLI
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

## 🔐 Variáveis de Ambiente

Copie `.env.example` para `.env` e preencha:

```env
SUPABASE_URL=https://xxdljaqqczbckxgygvzi.supabase.co
SUPABASE_SERVICE_KEY=sua_service_role_key
SHOPIFY_WEBHOOK_SECRET=shpss_seu_secret
```

## 📝 Configurar no Shopify

1. **Settings** → **Notifications** → **Webhooks**
2. **Create webhook:**
   - Event: `Order creation`
   - Format: `JSON`
   - URL: `https://seu-webhook.vercel.app/webhook/shopify`
3. Copie o **Webhook signing secret**
4. Adicione na Vercel como `SHOPIFY_WEBHOOK_SECRET`

## ✅ Testar

```bash
# Pedido de teste no Shopify
# Ou enviar test notification no webhook dashboard

# Verificar se salvou
node ../usuarios-que-compraram.js
```

## 📊 O que é Capturado

- ✅ Dados do pedido (order_id, valor, status)
- ✅ Dados do cliente (nome, email, telefone)
- ✅ Produtos comprados (JSON)
- ✅ GTX_UID (busca por email)
- ✅ UTMs e dados de tracking
- ✅ Geolocalização

## 🔍 Logs

**Vercel:**
- Dashboard → Functions → shopify-webhook

**Shopify:**
- Settings → Notifications → Webhooks → Recent deliveries

## 📚 Documentação Completa

Veja: `../CONFIGURAR-WEBHOOK.md`
