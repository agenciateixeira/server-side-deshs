# 🔔 Configurar Webhook do Shopify para Purchases

## 🎯 O que o Webhook Faz

Quando uma compra é finalizada no Shopify, o webhook:
1. ✅ Recebe os dados do pedido automaticamente
2. ✅ Busca o GTX_UID do cliente por email
3. ✅ Puxa UTMs, geolocalização e outros dados de tracking
4. ✅ Salva tudo na tabela `purchases` do Supabase
5. ✅ Permite análise completa da jornada até a compra

---

## 🚀 PASSO 1: Deploy do Webhook na Vercel

### **Opção A: Deploy via Vercel CLI (Recomendado)**

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY/webhook"

# Instalar Vercel CLI (se não tiver)
npm install -g vercel

# Fazer login na Vercel
vercel login

# Deploy do webhook
vercel --prod
```

**Siga os prompts:**
- Project name: `deshs-shopify-webhook`
- Link to existing project: `No`
- In which directory is your code located: `.`

**Após o deploy, você receberá a URL:**
```
https://deshs-shopify-webhook.vercel.app
```

---

### **Opção B: Deploy via Vercel Dashboard**

1. **Acesse:** https://vercel.com
2. **Clique em:** "Add New" → "Project"
3. **Import Git Repository** ou **Upload files**
4. **Selecione a pasta:** `webhook`
5. **Configure as variáveis de ambiente** (próximo passo)
6. **Deploy**

---

## 🔐 PASSO 2: Configurar Variáveis de Ambiente

Na Vercel Dashboard, vá em:
```
Project Settings → Environment Variables
```

Adicione:

| Key | Value |
|-----|-------|
| `SUPABASE_URL` | `https://xxdljaqqczbckxgygvzi.supabase.co` |
| `SUPABASE_SERVICE_KEY` | `eyJhbGciOiJI...` (sua service key) |
| `SHOPIFY_WEBHOOK_SECRET` | (vazio por enquanto, preencheremos depois) |

**⚠️ IMPORTANTE:** Use a **Service Role Key** do Supabase (não a Anon Key)

---

## 🔧 PASSO 3: Criar Webhook no Shopify

### **1. Acessar Configurações**

```
https://admin.shopify.com/store/9n1yn3-cw/settings/notifications
```

Ou:
1. Acesse: https://admin.shopify.com/store/9n1yn3-cw
2. Vá em: **Settings** → **Notifications**
3. Role até **Webhooks**

---

### **2. Criar Webhook**

Clique em **"Create webhook"**

**Configure:**

| Campo | Valor |
|-------|-------|
| **Event** | `Order creation` |
| **Format** | `JSON` |
| **URL** | `https://SEU-WEBHOOK.vercel.app/webhook/shopify` |
| **API version** | `2024-01 (Latest)` |

**Exemplo de URL:**
```
https://deshs-shopify-webhook.vercel.app/webhook/shopify
```

Clique em **"Save webhook"**

---

### **3. Copiar o Webhook Secret**

Depois de criar, o Shopify mostrará:
```
Webhook signing secret: shpss_abc123...
```

**Copie esse valor!**

---

## 🔐 PASSO 4: Adicionar o Secret na Vercel

1. Volte na **Vercel Dashboard**
2. **Settings** → **Environment Variables**
3. Adicione:

| Key | Value |
|-----|-------|
| `SHOPIFY_WEBHOOK_SECRET` | `shpss_abc123...` (o que você copiou) |

4. **Redeploy** o projeto para aplicar a mudança

---

## ✅ PASSO 5: Testar o Webhook

### **Opção A: Fazer um Pedido de Teste**

1. Acesse a loja: https://deshsbrand.com.br
2. Adicione um produto ao carrinho
3. Finalize a compra (use o checkout de teste do Shopify)

---

### **Opção B: Usar o Shopify Test**

1. No Shopify Admin, vá em:
   ```
   Settings → Notifications → Webhooks
   ```

2. Clique no webhook criado

3. Role até **"Recent deliveries"**

4. Clique em **"Send test notification"**

---

### **Verificar se Funcionou**

Execute o script:

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"

node usuarios-que-compraram.js
```

**Deve mostrar:**
```
💰 USUÁRIOS QUE COMPRARAM

Total de compras: 1

💰 COMPRA #1/1
────────────────────────────────────────────────────────────────────
Pedido: 1234567890
Valor: R$ 169.90
```

Se aparecer, **está funcionando!** ✅

---

## 🔧 PASSO 6: Verificar Logs

### **Na Vercel:**

1. Acesse o projeto no Vercel Dashboard
2. Vá em **"Functions"**
3. Clique em `shopify-webhook`
4. Veja os logs em tempo real

**Você deve ver:**
```
🎉 Webhook recebido do Shopify
📦 Pedido: #1001
💰 Valor: 169.90
💾 Salvando purchase no Supabase...
✅ Purchase salvo: abc123...
```

---

### **No Shopify:**

1. Vá em: `Settings → Notifications → Webhooks`
2. Clique no webhook
3. Veja **"Recent deliveries"**

**Status esperado:** `200 OK` ✅

---

## 🔍 Troubleshooting

### **Erro: 401 Unauthorized**

**Causa:** SUPABASE_SERVICE_KEY incorreto ou não configurado

**Solução:**
1. Verifique a Service Role Key no Supabase
2. Atualize na Vercel
3. Redeploy

---

### **Erro: 500 Internal Server Error**

**Causa:** Erro no código ou tabela não existe

**Solução:**
1. Verifique os logs na Vercel
2. Confirme que a tabela `purchases` existe no Supabase
3. Execute: `sql/00-LIMPAR-E-RECRIAR.sql` se necessário

---

### **Webhook não está sendo chamado**

**Causa:** URL incorreta ou webhook não ativado

**Solução:**
1. Verifique a URL do webhook no Shopify
2. Teste manualmente: `curl -X POST https://SEU-WEBHOOK.vercel.app/webhook/shopify`
3. Verifique se o webhook está "Enabled" no Shopify

---

### **Compra não aparece no Supabase**

**Causa:** GTX_UID não foi encontrado

**O que acontece:**
- Webhook recebe o pedido normalmente
- Mas não consegue associar com o usuário rastreado
- Compra é salva com `gtx_uid = null`

**Solução:**
- Normal para primeiras compras ou clientes antigos
- Novos clientes já terão GTX_UID capturado
- Verifique se o email do cliente existe na tabela `leads`

---

## 📊 Queries Úteis

### **Ver todas as compras**

```sql
SELECT
  order_number,
  nome,
  email,
  total,
  gtx_uid,
  created_at
FROM purchases
ORDER BY created_at DESC;
```

---

### **Ver compras COM tracking (GTX_UID)**

```sql
SELECT
  order_number,
  nome,
  total,
  utm_source,
  utm_campaign,
  cidade,
  estado
FROM purchases
WHERE gtx_uid IS NOT NULL
ORDER BY created_at DESC;
```

---

### **Ver compras SEM tracking**

```sql
SELECT
  order_number,
  nome,
  email,
  total,
  created_at
FROM purchases
WHERE gtx_uid IS NULL
ORDER BY created_at DESC;
```

**Isso é normal para:**
- Clientes antigos (antes do sistema)
- Compras diretas (sem navegação prévia)
- Clientes que limparam cookies

---

## 🎯 Próximos Passos

Depois que o webhook estiver funcionando:

1. ✅ Analisar jornada completa até compra
2. ✅ Calcular ROI por fonte de tráfego
3. ✅ Identificar produtos que mais convertem
4. ✅ Configurar Meta CAPI para enviar eventos de Purchase
5. ✅ Criar automações de remarketing

---

## 📞 Links Importantes

- **Vercel Dashboard:** https://vercel.com/dashboard
- **Shopify Webhooks:** https://admin.shopify.com/store/9n1yn3-cw/settings/notifications
- **Supabase Dashboard:** https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi

---

## ✅ Checklist

- [ ] Webhook deployado na Vercel
- [ ] Variáveis de ambiente configuradas
- [ ] Webhook criado no Shopify (Order creation)
- [ ] Webhook secret adicionado na Vercel
- [ ] Testado com pedido real ou test notification
- [ ] Compra aparecendo no Supabase
- [ ] Script `usuarios-que-compraram.js` mostrando dados

---

**Configure o webhook e complete o funil de tracking!** 🚀
