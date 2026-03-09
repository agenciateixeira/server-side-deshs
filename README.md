# 🔔 Server-Side Tracking - DESHS Shopify

Sistema completo de tracking server-side para loja Shopify com checkout Yampi.

## 🎯 O que faz

- ✅ Tracking de sessões com GTX User ID (cookie de 365 dias)
- ✅ Page views detalhados (produtos, coleções, páginas)
- ✅ Captura de leads (add to cart, checkout)
- ✅ Captura automática de purchases via webhook
- ✅ Geolocalização por IP
- ✅ UTMs e parâmetros de tracking
- ✅ Meta Pixel (fbp, fbc)
- ✅ Google Ads (gclid)

---

## 📋 Requisitos

- Node.js 18+
- Conta Supabase
- Loja Shopify
- Conta Vercel (para webhook)

---

## 🚀 Setup

### 1. Configuração Local

```bash
# Copiar configuração de exemplo
cp config.example.js config.js

# Editar config.js com suas credenciais
# IMPORTANTE: Nunca commite config.js!
```

### 2. Database Setup

Execute os SQLs na ordem:

```bash
# 1. Criar tabelas principais
sql/00-LIMPAR-E-RECRIAR.sql

# 2. Adicionar page views
sql/01-ADICIONAR-PAGE-VIEWS.sql

# 3. Corrigir preços (se necessário)
sql/02-CORRIGIR-PRECOS.sql
```

### 3. Shopify Setup

Instale via Shopify CLI:

```bash
# Login
shopify auth login

# Upload tracking
shopify theme push --only assets/gtx-tracking.js
shopify theme push --only layout/theme.liquid
```

### 4. Webhook Setup

Veja instruções completas em: `webhook/DEPLOY-AGORA.md`

Quick start:

```bash
cd webhook
npm install
vercel login
vercel --prod
```

Configure variáveis de ambiente na Vercel:
- `SUPABASE_URL`
- `SUPABASE_SERVICE_KEY`
- `SHOPIFY_WEBHOOK_SECRET`

---

## 📊 Scripts de Análise

```bash
# Ver todos usuários e suas jornadas
node consultar-usuarios.js

# Ver carrinhos abandonados
node carrinhos-abandonados.js

# Ver compras realizadas
node usuarios-que-compraram.js

# Ver todos eventos
node ver-todos-eventos.js

# Analisar jornada específica
node analisar-jornada.js

# Verificar dados capturados
node verificar-dados.js
```

---

## 🔐 Segurança

**NUNCA commite credenciais!**

Arquivos ignorados pelo git:
- `config.js` - Credenciais locais
- `.env` - Variáveis de ambiente
- `webhook/node_modules/` - Dependencies
- `.vercel/` - Config da Vercel

---

## 📁 Estrutura

```
├── assets/
│   └── gtx-tracking.js        # Script de tracking (deploy no Shopify)
├── layout/
│   └── theme.liquid           # Template modificado
├── sql/
│   ├── 00-LIMPAR-E-RECRIAR.sql
│   ├── 01-ADICIONAR-PAGE-VIEWS.sql
│   └── 02-CORRIGIR-PRECOS.sql
├── webhook/
│   ├── shopify-webhook.js     # Webhook serverless
│   └── vercel.json            # Config da Vercel
├── *.js                       # Scripts de análise
├── config.example.js          # Template de configuração
└── README.md                  # Este arquivo
```

---

## 🐛 Troubleshooting

### Preços errados (16990.00 ao invés de 169.90)

Execute: `sql/02-CORRIGIR-PRECOS.sql`

### Session não está sendo capturada

Verifique:
1. gtx-tracking.js está carregado no theme.liquid
2. Cookies estão habilitados
3. Script está antes do `</head>`

### Lead não captura na Yampi

Verifique se o domínio da Yampi está configurado corretamente no script.

### Webhook não recebe pedidos

Verifique:
1. Variáveis de ambiente na Vercel
2. URL do webhook no Shopify
3. Webhook secret está correto

---

## 📞 Suporte

Veja documentação completa em cada arquivo `.md`:
- `CONFIGURAR-WEBHOOK.md` - Setup do webhook
- `WEBHOOK-QUICK-START.md` - Quick start
- `webhook/DEPLOY-AGORA.md` - Deploy passo a passo

---

## ✅ Checklist de Setup

- [ ] Database criado no Supabase
- [ ] SQLs executados
- [ ] config.js criado com credenciais
- [ ] gtx-tracking.js deployado no Shopify
- [ ] theme.liquid modificado
- [ ] Webhook deployado na Vercel
- [ ] Variáveis de ambiente configuradas
- [ ] Webhook criado no Shopify
- [ ] Testado com pedido real

---

**🚀 Sistema desenvolvido para tracking completo da jornada do cliente!**
