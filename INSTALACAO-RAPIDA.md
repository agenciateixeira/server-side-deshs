# ⚡ Instalação Rápida - 5 Minutos

## 🎯 Passo 1: Supabase (2 min)

1. Acesse: https://supabase.com/dashboard/project/xxdljaqqczbckxgygvzi/editor
2. SQL Editor → New Query
3. Copie TUDO de: `sql/00-EXECUTAR-TUDO.sql`
4. Cole e clique em **Run**
5. Aguarde aparecer: `SETUP COMPLETO! ✅`

---

## 🎯 Passo 2: Shopify (3 min)

1. Acesse: https://admin.shopify.com/store/9n1yn3-cw/themes
2. **Actions → Edit code**
3. Abra: `theme.liquid` (em Layout)
4. Encontre: `</head>`
5. **COLE ANTES** do `</head>`:

```liquid
<!-- GTX Tracking -->
<script src="https://cdn.jsdelivr.net/gh/seu-usuario/shopify-tracking@main/gtx-tracking.js" defer></script>
```

**OU** cole o código inline (copie de `shopify/gtx-tracking.js`)

6. **Save**

---

## 🎯 Passo 3: Meta Pixel (30 seg)

1. Acesse: https://admin.shopify.com/store/9n1yn3-cw/settings/customer_events
2. Cole Pixel ID: `1473524487353625`
3. Save

---

## ✅ Testar

1. Abra a loja em modo anônimo
2. Adicione produto ao carrinho
3. Vá no Supabase e execute:

```sql
SELECT * FROM leads ORDER BY created_at DESC LIMIT 1;
```

4. Se viu o lead com cidade/estado → **Funcionando!** ✅

---

## 📞 Dúvidas?

Veja: `README.md` (documentação completa)
