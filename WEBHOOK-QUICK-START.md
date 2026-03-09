# ⚡ Webhook - Quick Start (5 Minutos)

## 🎯 O que Fazer

Configurar webhook para capturar compras automaticamente do Shopify.

---

## 🚀 PASSO 1: Deploy na Vercel (2 min)

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY/webhook"

# Instalar Vercel (se não tiver)
npm install -g vercel

# Login
vercel login

# Deploy
vercel --prod
```

**Copie a URL que aparecer:**
```
https://seu-webhook-123.vercel.app
```

---

## 🔐 PASSO 2: Configurar Variáveis (1 min)

Na Vercel Dashboard (https://vercel.com/dashboard):

1. Abra o projeto deployado
2. **Settings** → **Environment Variables**
3. Adicione:

```
SUPABASE_URL = sua_url_do_supabase
SUPABASE_SERVICE_KEY = sua_service_role_key
SHOPIFY_WEBHOOK_SECRET = (deixe vazio por agora)
```

4. **Save**

---

## 🔔 PASSO 3: Criar Webhook no Shopify (2 min)

1. **Abra:**
   ```
   https://admin.shopify.com/store/9n1yn3-cw/settings/notifications
   ```

2. **Role até "Webhooks"**

3. **Clique em "Create webhook"**

4. **Preencha:**
   - Event: `Order creation`
   - Format: `JSON`
   - URL: `https://seu-webhook-123.vercel.app/webhook/shopify`

5. **Save webhook**

6. **Copie o "Webhook signing secret"** (começa com `shpss_...`)

---

## 🔐 PASSO 4: Adicionar Secret na Vercel (1 min)

1. Volte na **Vercel Dashboard**
2. **Settings** → **Environment Variables**
3. **Edit** a variável `SHOPIFY_WEBHOOK_SECRET`
4. Cole o valor copiado: `shpss_...`
5. **Save**
6. **Redeploy** (na aba Deployments, clique nos 3 pontos → Redeploy)

---

## ✅ PASSO 5: Testar

### **Opção A: Pedido Real**

1. Faça um pedido de teste na loja
2. Execute:

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"
node usuarios-que-compraram.js
```

**Deve aparecer a compra!** ✅

---

### **Opção B: Test Notification**

1. No Shopify: `Settings → Notifications → Webhooks`
2. Clique no webhook criado
3. Role até **"Recent deliveries"**
4. Clique em **"Send test notification"**
5. Deve aparecer `200 OK`

---

## 🎉 Pronto!

Agora todas as compras serão capturadas automaticamente no Supabase com:

✅ Dados do cliente
✅ Produtos comprados
✅ GTX_UID (jornada completa)
✅ UTMs e origem
✅ Geolocalização

---

## 📊 Ver Compras

```bash
node usuarios-que-compraram.js
```

---

## 🔍 Ver Logs

**Vercel:**
- Dashboard → seu projeto → Functions → shopify-webhook → Logs

**Shopify:**
- Settings → Notifications → Webhooks → seu webhook → Recent deliveries

---

## ⚠️ Troubleshooting

**Erro 401:** Service key incorreta
**Erro 500:** Verifique logs na Vercel
**Não recebe webhook:** Verifique URL no Shopify

---

**Tempo total: ~5 minutos** ⏱️

**Guia completo:** `CONFIGURAR-WEBHOOK.md`
