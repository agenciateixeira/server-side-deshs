# 🎯 Configurar Meta Conversions API (CAPI)

Guia completo para enviar eventos de Purchase server-side para o Meta Pixel.

---

## 🎯 Por que usar Meta CAPI?

✅ **Melhor qualidade de dados** - Dados enviados direto do servidor
✅ **Bypass de Ad Blockers** - Não bloqueado por navegadores
✅ **Deduplicação** - Usa event_id para evitar duplicatas
✅ **Dados enriquecidos** - Envia nome, email, telefone, localização (hashed)
✅ **Melhor performance** - Meta recebe dados completos para otimização

---

## 📋 O QUE SERÁ ENVIADO

Quando uma compra acontecer, o webhook envia automaticamente:

### **Dados do usuário (hashed com SHA256):**
- Email
- Telefone
- Nome (primeiro e último)
- Cidade
- Estado
- País
- IP
- User Agent
- FBP (Facebook Pixel cookie)
- FBC (Facebook Click ID)
- GTX_UID (como external_id)

### **Dados da compra:**
- Valor total
- Produtos (IDs, quantidades, preços)
- Moeda (BRL)
- Event ID (para deduplicação)
- Timestamp
- UTMs (via session)

---

## 🚀 PASSO 1: Gerar Token de Acesso

### **1. Acesse o Business Manager**

https://business.facebook.com/settings/system-users

### **2. Criar System User**

1. Vá em **"System users"** (Usuários do sistema)
2. Clique em **"Add"** (Adicionar)
3. Nome: `Server-Side Tracking DESHS`
4. Role: **Admin**
5. **Create**

### **3. Gerar Token**

1. Clique no usuário criado
2. Clique em **"Generate new token"**
3. App: Selecione seu app ou crie um novo
4. **Permissões necessárias:**
   - `ads_management`
   - `business_management`
5. Token expiration: **Never expire** (não expira)
6. **Generate token**
7. **COPIE O TOKEN** (só aparece uma vez!)

Formato: `EAAXfJd6rLTkBQ...` (token longo)

### **4. Atribuir Assets**

1. No mesmo usuário do sistema
2. **"Assign assets"**
3. Selecione: **Pixels**
4. Marque o pixel: **1473524487353625**
5. Permissões: **Manage pixel** (Gerenciar pixel)
6. **Save changes**

---

## 🔐 PASSO 2: Configurar na Vercel

### **Adicionar variáveis de ambiente:**

Vá em: https://vercel.com/guilhermes-projects-2870101b/webhook/settings/environment-variables

**Adicione:**

```
Name: META_PIXEL_ID
Value: 1473524487353625
Environment: Production
```

```
Name: META_ACCESS_TOKEN
Value: EAAXfJd6rLTkBQ... (cole o token que você copiou)
Environment: Production
```

**Opcional - Para testar:**

```
Name: META_TEST_CODE
Value: TEST12345 (código de teste do Events Manager)
Environment: Production
```

---

## 🚀 PASSO 3: Redeploy

Após adicionar as variáveis, faça o redeploy:

```bash
cd webhook
vercel --prod --yes
```

Ou na Vercel Dashboard:
- Aba **Deployments**
- Clique nos **3 pontinhos** do último deploy
- **Redeploy**

---

## 🧪 PASSO 4: Testar

### **Opção A: Teste local**

```bash
node testar-webhook.js
```

Verifique nos logs se aparece:
```
✅ Evento enviado para Meta CAPI
```

### **Opção B: Events Manager (Teste de Evento)**

1. **Ative o Test Events:**
   - Acesse: https://business.facebook.com/events_manager2/list/pixel/1473524487353625
   - Clique em **"Test events"**
   - Copie o código de teste (ex: `TEST12345`)
   - Adicione como `META_TEST_CODE` na Vercel
   - Redeploy

2. **Envie um pedido de teste:**
   ```bash
   node testar-webhook.js
   ```

3. **Veja no Events Manager:**
   - Aba **"Test events"**
   - Deve aparecer o evento **Purchase**
   - Veja os dados enviados (valor, produtos, usuário)

### **Opção C: Pedido Real**

1. Faça um pedido na loja
2. Veja nos logs da Vercel:
   - https://vercel.com/guilhermes-projects-2870101b/webhook/logs
   - Procure por: `✅ Evento enviado para Meta CAPI`

3. Veja no Events Manager:
   - https://business.facebook.com/events_manager2/list/pixel/1473524487353625
   - Aba **"Overview"**
   - Deve aparecer evento **Purchase** (server-side)

---

## 📊 PASSO 5: Verificar Quality Score

Após alguns eventos, verifique a qualidade:

1. **Events Manager → Data sources → Seu Pixel**
2. Veja o **Event Match Quality (EMQ)**
3. Ideal: **8.0+** (bom matching de dados)

**Fatores que melhoram o EMQ:**
- ✅ Email (hashed)
- ✅ Telefone (hashed)
- ✅ Nome (hashed)
- ✅ Cidade, Estado, País (hashed)
- ✅ IP do cliente
- ✅ User Agent
- ✅ FBP e FBC
- ✅ External ID (GTX_UID)

---

## 🎯 PASSO 6: Criar Conversões Personalizadas

### **1. Acessar Conversões Personalizadas:**

https://business.facebook.com/events_manager2/list/pixel/1473524487353625/custom_conversions

### **2. Criar Conversão:**

Clique em **"Create custom conversion"**

### **Exemplos de conversões:**

#### **A) Compra com Frete Grátis**
```
Name: Purchase - Frete Grátis
Data source: Seu pixel
Event: Purchase
Condition: shipping_cost = 0
```

#### **B) Compra Acima de R$ 200**
```
Name: Purchase - High Value (R$200+)
Data source: Seu pixel
Event: Purchase
Condition: value ≥ 200
```

#### **C) Compra por UTM Source**
```
Name: Purchase - Instagram
Data source: Seu pixel
Event: Purchase
URL contains: utm_source=instagram
```

#### **D) Compra em São Paulo**
```
Name: Purchase - São Paulo
Data source: Seu pixel
Event: Purchase
Custom parameter: city equals "São Paulo"
```

---

## 🔍 Troubleshooting

### **Erro: Invalid Access Token**

- Token expirado ou sem permissões
- Gere novo token com permissões corretas
- Verifique se o token tem acesso ao pixel

### **Evento não aparece no Events Manager**

1. Verifique logs da Vercel (erros?)
2. Verifique se META_PIXEL_ID e META_ACCESS_TOKEN estão corretos
3. Teste com `META_TEST_CODE` ativo

### **EMQ baixo (< 6.0)**

- Verifique se email, telefone e nome estão sendo capturados
- Verifique se FBP e FBC estão sendo enviados
- Certifique-se que IP e User Agent estão corretos

### **Eventos duplicados**

- Sistema usa `event_id` para deduplicação
- Mesmo evento do frontend (Pixel) + backend (CAPI) não duplica
- Verifique se o frontend está usando o mesmo `event_id`

---

## 📊 Monitorar Resultados

### **Métricas importantes:**

- **Event Match Quality:** 8.0+
- **Server events:** Crescendo com as compras
- **Deduplication rate:** Alto (evita duplicatas)
- **Attributed conversions:** Compras atribuídas aos anúncios

### **Dashboards:**

- **Events Manager:** Todos os eventos recebidos
- **Ads Manager:** Performance das campanhas com CAPI
- **Attribution:** Jornada completa do cliente

---

## ✅ Checklist

- [ ] Token de acesso gerado
- [ ] Token com permissões corretas
- [ ] Pixel atribuído ao system user
- [ ] Variáveis configuradas na Vercel (META_PIXEL_ID e META_ACCESS_TOKEN)
- [ ] Webhook redeployado
- [ ] Teste enviado com sucesso
- [ ] Evento apareceu no Events Manager
- [ ] EMQ verificado (8.0+)
- [ ] Conversões personalizadas criadas

---

## 🎉 Pronto!

Agora todas as compras serão enviadas automaticamente para a Meta CAPI com dados completos e enriquecidos!

**Benefícios:**
- ✅ Melhor otimização dos anúncios
- ✅ Tracking mais preciso
- ✅ Bypass de ad blockers
- ✅ Dados completos para remarketing
- ✅ Melhor atribuição de conversões

---

## 📞 Links Importantes

- **Events Manager:** https://business.facebook.com/events_manager2
- **System Users:** https://business.facebook.com/settings/system-users
- **Meta CAPI Docs:** https://developers.facebook.com/docs/marketing-api/conversions-api
- **Vercel Dashboard:** https://vercel.com/guilhermes-projects-2870101b/webhook
