# 🚀 Comandos Shopify CLI - Execute Manualmente

## ⚠️ O Shopify CLI precisa de confirmação interativa

Você precisa executar estes comandos **no seu terminal local** (fora do Claude Code):

---

## 📤 Opção 1: Upload via CLI (Recomendado)

### **1. Fazer upload do arquivo de tracking**

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"

shopify theme push --store 9n1yn3-cw.myshopify.com \
  --theme 149710110876 \
  --only assets/gtx-tracking.js
```

**Quando perguntar:** "Push theme files to the live theme?"
**Responda:** `y` (yes)

---

### **2. Fazer upload do theme.liquid modificado**

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"

shopify theme push --store 9n1yn3-cw.myshopify.com \
  --theme 149710110876 \
  --only layout/theme.liquid
```

**Quando perguntar:** "Push theme files to the live theme?"
**Responda:** `y` (yes)

---

## 📝 Opção 2: Copiar Código Manualmente (Mais Rápido)

### **Passo 1: Acessar Editor de Código**

1. Acesse: https://admin.shopify.com/store/9n1yn3-cw/themes
2. Clique em **Actions → Edit code**

---

### **Passo 2: Criar arquivo gtx-tracking.js**

1. No editor, vá em **Assets**
2. Clique em **Add a new asset**
3. Escolha **Create a blank file**
4. Nome do arquivo: `gtx-tracking.js`
5. Clique em **Add asset**
6. **Copie TUDO** do arquivo:
   `/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY/shopify/gtx-tracking.js`
7. Cole no editor
8. Clique em **Save** (Ctrl+S)

---

### **Passo 3: Editar theme.liquid**

1. No editor, vá em **Layout**
2. Clique em **theme.liquid**
3. Encontre a tag: `</head>` (linha ~67)
4. **ANTES** do `</head>`, adicione:

```liquid
<!-- GTX Server-Side Tracking -->
<script src="{{ 'gtx-tracking.js' | asset_url }}" defer></script>
```

5. Clique em **Save** (Ctrl+S)

---

## ✅ Verificar Se Funcionou

### **Teste 1: Ver se arquivo foi criado**

1. No editor Shopify, vá em **Assets**
2. Procure: `gtx-tracking.js`
3. Deve aparecer na lista ✅

---

### **Teste 2: Abrir a loja e verificar**

1. Abra: https://9n1yn3-cw.myshopify.com
2. Abra Console do navegador (F12 → Console)
3. Digite: `document.cookie`
4. Veja se tem: `_gtx_uid`
5. Se tiver → **Funcionando!** ✅

---

### **Teste 3: Verificar no Supabase**

1. Acesse: https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi/editor
2. Execute:

```sql
SELECT * FROM sessions ORDER BY created_at DESC LIMIT 1;
```

3. Se aparecer uma sessão com sua cidade/estado → **Funcionando!** ✅

---

### **Teste 4: Add to Cart**

1. Na loja, adicione um produto ao carrinho
2. No Supabase, execute:

```sql
SELECT * FROM leads WHERE evento_tipo = 'add_to_cart' ORDER BY created_at DESC LIMIT 1;
```

3. Se aparecer o lead → **Add to Cart funcionando!** ✅

---

## 🔧 Troubleshooting

### **Erro: "asset_url" filter not found**

**Causa:** Sintaxe errada

**Solução:** Use exatamente:
```liquid
<script src="{{ 'gtx-tracking.js' | asset_url }}" defer></script>
```

---

### **Código não executa**

**Causa:** Arquivo não foi salvo em Assets

**Solução:**
1. Vá em Assets
2. Verifique se `gtx-tracking.js` existe
3. Se não existir, crie novamente

---

### **Sessões não salvam no Supabase**

**Causa:** Credenciais erradas ou RLS bloqueando

**Solução:**
1. Verifique se executou o SQL: `sql/00-LIMPAR-E-RECRIAR.sql`
2. Teste: `SELECT * FROM sessions LIMIT 1;`
3. Se der erro, execute o SQL novamente

---

## 📊 Próximos Passos Depois de Instalar

1. ✅ Testar Add to Cart
2. ✅ Ver eventos no Meta Test Events
3. ✅ Analisar dados no Supabase
4. ✅ Criar scripts de sincronização Meta CAPI
5. ✅ Configurar webhook para purchases

---

**Escolha a Opção 1 (CLI) ou Opção 2 (Manual) e execute!** 🚀
