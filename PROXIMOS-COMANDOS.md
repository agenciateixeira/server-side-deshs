# ⚡ Próximos Comandos - Copiar e Colar

## 🎯 AGORA (Instalar em 5 minutos)

### **1. Executar SQL no Supabase**

```bash
# Abra este link:
https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi/editor

# Depois:
# 1. Clique em "New Query"
# 2. Copie TUDO de: sql/00-EXECUTAR-TUDO.sql
# 3. Cole no editor
# 4. Clique em "Run"
# 5. Aguarde: "SETUP COMPLETO! ✅"
```

---

### **2. Instalar Código na Shopify**

```bash
# Abra este link:
https://admin.shopify.com/store/9n1yn3-cw/themes

# Depois:
# 1. Clique em "Actions → Edit code"
# 2. Abra: theme.liquid (em Layout)
# 3. Encontre: </head>
# 4. ANTES do </head>, cole:
```

```liquid
<!-- GTX Server-Side Tracking -->
<script>
// Copie TUDO de: shopify/gtx-tracking.js
// E cole aqui (entre as tags <script> e </script>)
</script>
```

```bash
# 5. Salve (Ctrl+S ou botão Save)
```

---

### **3. Configurar Meta Pixel**

```bash
# Abra este link:
https://admin.shopify.com/store/9n1yn3-cw/settings/customer_events

# Depois:
# 1. Role até "Facebook Pixel"
# 2. Cole o Pixel ID: 1473524487353625
# 3. Clique em "Save"
```

---

### **4. Testar**

```bash
# 1. Abra a loja em modo anônimo:
https://9n1yn3-cw.myshopify.com

# 2. Adicione um produto ao carrinho

# 3. Vá no Supabase e execute:
https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi/editor

# Cole e execute:
SELECT * FROM leads WHERE evento_tipo = 'add_to_cart' ORDER BY created_at DESC LIMIT 1;

# 4. Se viu o lead com cidade/estado → FUNCIONANDO! ✅
```

---

### **5. Ver no Meta Test Events**

```bash
# Abra:
https://business.facebook.com/events_manager2/list/pixel/1473524487353625/test_events

# Clique em "Test Events"
# Adicione produto ao carrinho na loja
# Veja se evento "AddToCart" aparece
```

---

## 🔧 DEPOIS (Desenvolvimento)

### **Instalar Dependências Node.js**

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"

npm install
```

---

### **Testar Conexões**

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"

npm test
```

**Resultado esperado:**
```
✅ Supabase conectado!
✅ Meta CAPI conectado!
✅ Tudo funcionando!
```

---

## 📊 Queries Úteis (Copiar e Colar no Supabase)

### **Ver Add to Carts de hoje**

```sql
SELECT
  produto_nome,
  COUNT(*) as total,
  SUM(valor_produto) as valor_total,
  cidade,
  estado
FROM leads
WHERE evento_tipo = 'add_to_cart'
  AND created_at >= CURRENT_DATE
GROUP BY produto_nome, cidade, estado
ORDER BY total DESC;
```

---

### **Ver sessões por cidade (últimos 7 dias)**

```sql
SELECT
  cidade,
  estado,
  COUNT(*) as visitas,
  COUNT(*) FILTER (WHERE converteu = true) as conversoes,
  ROUND(
    COUNT(*) FILTER (WHERE converteu = true)::numeric / COUNT(*) * 100,
    2
  ) as taxa_conversao_percent
FROM sessions
WHERE created_at >= CURRENT_DATE - INTERVAL '7 days'
  AND cidade IS NOT NULL
GROUP BY cidade, estado
ORDER BY visitas DESC
LIMIT 10;
```

---

### **Taxa de conversão geral**

```sql
SELECT
  COUNT(DISTINCT s.id) as total_sessoes,
  COUNT(DISTINCT l.id) as total_add_to_carts,
  ROUND(
    COUNT(DISTINCT l.id)::numeric / COUNT(DISTINCT s.id) * 100,
    2
  ) as taxa_conversao_percent
FROM sessions s
LEFT JOIN leads l ON l.session_id = s.session_id
WHERE s.created_at >= CURRENT_DATE - INTERVAL '7 days';
```

---

### **Produtos mais populares por região**

```sql
SELECT
  l.estado,
  l.cidade,
  l.produto_nome,
  COUNT(*) as total_add_to_carts,
  SUM(l.valor_produto) as valor_total
FROM leads l
WHERE l.evento_tipo = 'add_to_cart'
  AND l.cidade IS NOT NULL
  AND l.created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY l.estado, l.cidade, l.produto_nome
ORDER BY total_add_to_carts DESC
LIMIT 20;
```

---

## 🚀 Comandos Git

### **Ver status**

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"

git status
git log --oneline
```

---

### **Fazer backup**

```bash
cd "/Users/guilhermeteixeira/Documents/AGENCIA GTX./SERVER-SIDE-DESHS-SHOPIFY"

git add .
git commit -m "backup: salvando alterações"
```

---

## 📞 Links Importantes

### **Supabase:**
- Dashboard: https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi
- SQL Editor: https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi/editor
- Table Editor: https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi/editor

### **Meta:**
- Events Manager: https://business.facebook.com/events_manager2
- Pixel Overview: https://business.facebook.com/events_manager2/list/pixel/1473524487353625
- Test Events: https://business.facebook.com/events_manager2/list/pixel/1473524487353625/test_events

### **Shopify:**
- Admin: https://admin.shopify.com/store/9n1yn3-cw
- Themes: https://admin.shopify.com/store/9n1yn3-cw/themes
- Settings: https://admin.shopify.com/store/9n1yn3-cw/settings
- Customer Events: https://admin.shopify.com/store/9n1yn3-cw/settings/customer_events

---

## ✅ Checklist

- [ ] SQL executado no Supabase
- [ ] Código instalado no theme.liquid
- [ ] Meta Pixel configurado
- [ ] Testado (lead capturado)
- [ ] Evento aparecendo na Meta
- [ ] Geolocalização funcionando

---

**Copie e cole os comandos acima conforme necessário!** ⚡
