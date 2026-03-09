/**
 * GTX - Shopify + Yampi Server-Side Tracking
 * Versão: 2.0.0
 * Loja: DESHS (9n1yn3-cw.myshopify.com)
 * Checkout: Yampi
 */

(function() {
  'use strict';

  // ============================================
  // CONFIGURAÇÕES
  // ============================================

  const GTX_CONFIG = {
    supabaseUrl: 'https://xxdljaqqczbckxgygvzi.supabase.co',
    supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4ZGxqYXFxY3piY2t4Z3lndnppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwNDU2NjcsImV4cCI6MjA4ODYyMTY2N30.Hw6F_ipd5_QH5VsaYou8r4QmCYJr2lMOsFLVkmKKdPQ',
    pixelId: '1473524487353625',
    debug: true // ATIVAR DEBUG para ver logs
  };

  const log = (...args) => GTX_CONFIG.debug && console.log('[GTX]', ...args);
  const logError = (...args) => console.error('[GTX]', ...args);

  // ============================================
  // COOKIES
  // ============================================

  function getCookie(name) {
    if (typeof document === 'undefined') return null;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  function setCookie(name, value, days) {
    if (typeof document === 'undefined') return;
    const expires = new Date();
    expires.setTime(expires.getTime() + (days * 24 * 60 * 60 * 1000));
    document.cookie = `${name}=${value}; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
  }

  // ============================================
  // GTX USER ID (Cookie de 365 dias)
  // ============================================

  function getGTXUserID() {
    let uid = getCookie('_gtx_uid');
    if (!uid) {
      uid = 'gtx_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      setCookie('_gtx_uid', uid, 365);
      log('✅ Novo GTX User ID criado:', uid);
    } else {
      log('✅ GTX User ID existente:', uid);
    }
    return uid;
  }

  // ============================================
  // SESSION ID (sessionStorage)
  // ============================================

  function getSessionID() {
    if (typeof sessionStorage === 'undefined') return null;

    let sessionId = sessionStorage.getItem('_gtx_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('_gtx_session_id', sessionId);
      log('✅ Nova sessão criada:', sessionId);
    } else {
      log('✅ Sessão existente:', sessionId);
    }
    return sessionId;
  }

  // ============================================
  // BUSCAR IP E GEOLOCALIZAÇÃO
  // ============================================

  async function getUserIP() {
    try {
      const response = await fetch('https://api.ipify.org?format=json');
      const data = await response.json();
      log('✅ IP capturado:', data.ip);
      return data.ip;
    } catch (error) {
      logError('❌ Erro ao buscar IP:', error);
      return null;
    }
  }

  async function getGeolocation(ip) {
    if (!ip) return {};

    try {
      const response = await fetch(`https://ipapi.co/${ip}/json/`);
      const data = await response.json();

      if (data.city && data.region && data.country_name) {
        log('✅ Geolocalização:', data.city, data.region, data.country_name);
        return {
          pais: data.country_name,
          pais_codigo: data.country_code,
          estado: data.region,
          estado_codigo: data.region_code,
          cidade: data.city
        };
      }
    } catch (error) {
      logError('❌ Erro ao buscar geolocalização:', error);
    }

    return {};
  }

  // ============================================
  // CAPTURAR DADOS DE TRACKING
  // ============================================

  async function captureTrackingData() {
    if (typeof window === 'undefined') return null;

    const urlParams = new URLSearchParams(window.location.search);
    const userIP = await getUserIP();
    const geo = await getGeolocation(userIP);

    const data = {
      gtx_uid: getGTXUserID(),
      session_id: getSessionID(),
      fbp: getCookie('_fbp'),
      fbc: getCookie('_fbc'),
      gclid: urlParams.get('gclid'),
      event_id: 'evt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      utm_source: urlParams.get('utm_source'),
      utm_medium: urlParams.get('utm_medium'),
      utm_campaign: urlParams.get('utm_campaign'),
      utm_content: urlParams.get('utm_content'),
      utm_term: urlParams.get('utm_term'),
      user_agent: navigator.userAgent,
      ip_address: userIP,
      url_origem: window.location.href,
      ...geo
    };

    log('📊 Tracking data capturado:', data);
    return data;
  }

  // ============================================
  // SALVAR NO SUPABASE
  // ============================================

  async function saveToSupabase(table, data) {
    try {
      log(`📤 Enviando para Supabase (${table})...`, data);

      const response = await fetch(`${GTX_CONFIG.supabaseUrl}/rest/v1/${table}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': GTX_CONFIG.supabaseAnonKey,
          'Authorization': `Bearer ${GTX_CONFIG.supabaseAnonKey}`,
          'Prefer': 'return=representation'
        },
        body: JSON.stringify(data)
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      log(`✅ Salvo em ${table}:`, result);
      return result[0];

    } catch (error) {
      logError(`❌ Erro ao salvar em ${table}:`, error);
      return null;
    }
  }

  // ============================================
  // ENVIAR EVENTO PARA META PIXEL
  // ============================================

  function sendPixelEvent(eventName, eventID, params = {}) {
    if (typeof fbq === 'function') {
      fbq('track', eventName, params, { eventID: eventID });
      log(`✅ Pixel Event enviado: ${eventName}`, eventID, params);
    } else {
      log('⚠️ Meta Pixel (fbq) não encontrado');
    }
  }

  // ============================================
  // DETECTAR TIPO DE PÁGINA
  // ============================================

  function getPageType() {
    const url = window.location.pathname.toLowerCase();
    const hostname = window.location.hostname;

    // Checkout Yampi
    if (hostname.includes('seguro.') && url.includes('/checkout')) {
      return 'checkout';
    }

    // Páginas Shopify
    if (url === '/' || url === '') return 'home';
    if (url.includes('/products/')) return 'product';
    if (url.includes('/collections/')) return 'collection';
    if (url.includes('/cart')) return 'cart';
    if (url.includes('/pages/')) return 'page';
    if (url.includes('/blogs/')) return 'blog';
    if (url.includes('/search')) return 'search';
    if (url.includes('/account')) return 'account';

    return 'other';
  }

  // ============================================
  // DETECTAR DEVICE TYPE
  // ============================================

  function getDeviceType() {
    const ua = navigator.userAgent.toLowerCase();
    if (/(tablet|ipad|playbook|silk)|(android(?!.*mobi))/i.test(ua)) {
      return 'tablet';
    }
    if (/Mobile|Android|iP(hone|od)|IEMobile|BlackBerry|Kindle|Silk-Accelerated|(hpw|web)OS|Opera M(obi|ini)/.test(ua)) {
      return 'mobile';
    }
    return 'desktop';
  }

  // ============================================
  // EXTRAIR DADOS DE PRODUTO DA PÁGINA
  // ============================================

  function getProductDataFromPage() {
    try {
      // Shopify meta product
      const metaProduct = document.querySelector('meta[property="og:type"][content="product"]');
      if (!metaProduct) return null;

      const productId = document.querySelector('meta[property="product:product_id"]')?.content;
      const productName = document.querySelector('meta[property="og:title"]')?.content;
      const productPrice = document.querySelector('meta[property="product:price:amount"]')?.content;

      // Alternativa: JSON-LD
      const jsonLd = document.querySelector('script[type="application/ld+json"]');
      if (jsonLd) {
        try {
          const data = JSON.parse(jsonLd.textContent);
          if (data['@type'] === 'Product') {
            return {
              id: data.sku || productId,
              nome: data.name || productName,
              preco: normalizePrice(data.offers?.price || productPrice)
            };
          }
        } catch (e) {}
      }

      return {
        id: productId,
        nome: productName,
        preco: normalizePrice(productPrice)
      };
    } catch (error) {
      return null;
    }
  }

  // ============================================
  // RASTREAR PAGE VIEW INDIVIDUAL
  // ============================================

  async function trackPageView() {
    log('📄 Rastreando page view individual...');

    const trackingData = await captureTrackingData();
    const pageType = getPageType();
    const deviceType = getDeviceType();
    const productData = pageType === 'product' ? getProductDataFromPage() : null;

    // Detectar coleção
    let collectionHandle = null;
    let collectionTitle = null;
    if (pageType === 'collection') {
      const pathParts = window.location.pathname.split('/');
      collectionHandle = pathParts[pathParts.length - 1] || pathParts[pathParts.length - 2];
      collectionTitle = document.querySelector('h1')?.textContent || collectionHandle;
    }

    const pageViewData = {
      gtx_uid: trackingData.gtx_uid,
      session_id: trackingData.session_id,
      url: window.location.href,
      page_title: document.title,
      page_type: pageType,
      referrer: document.referrer,
      produto_id: productData?.id,
      produto_nome: productData?.nome,
      produto_preco: productData?.preco ? parseFloat(productData.preco) : null,
      collection_handle: collectionHandle,
      collection_title: collectionTitle,
      ip_address: trackingData.ip_address,
      user_agent: trackingData.user_agent,
      device_type: deviceType,
      utm_source: trackingData.utm_source,
      utm_medium: trackingData.utm_medium,
      utm_campaign: trackingData.utm_campaign,
      utm_content: trackingData.utm_content,
      utm_term: trackingData.utm_term,
      pais: trackingData.pais,
      pais_codigo: trackingData.pais_codigo,
      estado: trackingData.estado,
      estado_codigo: trackingData.estado_codigo,
      cidade: trackingData.cidade,
      fbp: trackingData.fbp,
      fbc: trackingData.fbc,
      gclid: trackingData.gclid,
      page_loaded_at: new Date().toISOString()
    };

    const saved = await saveToSupabase('page_views', pageViewData);

    if (saved) {
      log('✅ Page view salvo:', pageType);

      // Rastrear tempo na página quando sair
      const pageViewId = saved.id;
      const startTime = Date.now();

      // Detectar scroll depth
      let maxScrollDepth = 0;
      window.addEventListener('scroll', () => {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrollPercent = Math.round((scrollTop / scrollHeight) * 100);
        if (scrollPercent > maxScrollDepth) {
          maxScrollDepth = scrollPercent;
        }
      });

      // Atualizar quando sair da página
      window.addEventListener('beforeunload', () => {
        const timeOnPage = Math.round((Date.now() - startTime) / 1000);

        // Usar sendBeacon para garantir envio
        const updateData = {
          time_on_page: timeOnPage,
          scroll_depth: maxScrollDepth,
          page_unloaded_at: new Date().toISOString()
        };

        navigator.sendBeacon(
          `${GTX_CONFIG.supabaseUrl}/rest/v1/page_views?id=eq.${pageViewId}`,
          JSON.stringify(updateData)
        );
      });
    }

    return saved;
  }

  // ============================================
  // RASTREAR SESSÃO (Page View)
  // ============================================

  async function trackSession() {
    log('🚀 Iniciando tracking de sessão...');

    const trackingData = await captureTrackingData();

    if (!trackingData) {
      logError('❌ Falha ao capturar tracking data');
      return;
    }

    const sessionData = {
      session_id: trackingData.session_id,
      gtx_uid: trackingData.gtx_uid,
      ip_address: trackingData.ip_address,
      user_agent: trackingData.user_agent,
      fbp: trackingData.fbp,
      fbc: trackingData.fbc,
      gclid: trackingData.gclid,
      utm_source: trackingData.utm_source,
      utm_medium: trackingData.utm_medium,
      utm_campaign: trackingData.utm_campaign,
      utm_content: trackingData.utm_content,
      utm_term: trackingData.utm_term,
      pais: trackingData.pais,
      pais_codigo: trackingData.pais_codigo,
      estado: trackingData.estado,
      estado_codigo: trackingData.estado_codigo,
      cidade: trackingData.cidade,
      url_origem: trackingData.url_origem,
      page_title: document.title,
      referrer: document.referrer
    };

    await saveToSupabase('sessions', sessionData);

    sendPixelEvent('PageView', trackingData.event_id);

    // Rastrear page view individual
    await trackPageView();
  }

  // ============================================
  // NORMALIZAR PREÇO (Shopify retorna em centavos)
  // ============================================

  function normalizePrice(price) {
    if (!price) return 0;

    const numPrice = parseFloat(price);

    // Se o preço for muito alto, provavelmente está em centavos
    // Shopify API retorna preços em centavos (ex: 16990 = R$ 169.90)
    if (numPrice > 1000) {
      return numPrice / 100;
    }

    return numPrice;
  }

  // ============================================
  // RASTREAR ADD TO CART (Yampi)
  // ============================================

  async function trackAddToCart(product) {
    log('🛒 Add to Cart detectado:', product);

    const trackingData = await captureTrackingData();

    const leadData = {
      ...trackingData,
      evento_tipo: 'add_to_cart',
      produto_id: product.id || product.sku_id || product.variant_id,
      produto_nome: product.name || product.title || product.product_title,
      produto_variante: product.variant_name || product.variant_title,
      quantidade: product.quantity || 1,
      valor_produto: normalizePrice(product.price),
      status: 'novo'
    };

    const saved = await saveToSupabase('leads', leadData);

    if (saved) {
      sendPixelEvent('AddToCart', trackingData.event_id, {
        content_name: leadData.produto_nome,
        content_ids: [leadData.produto_id],
        content_type: 'product',
        value: leadData.valor_produto,
        currency: 'BRL'
      });
    }
  }

  // ============================================
  // RASTREAR CHECKOUT INICIADO
  // ============================================

  async function trackInitiateCheckout(cartData) {
    log('💳 Checkout iniciado:', cartData);

    const trackingData = await captureTrackingData();

    const firstItem = cartData.items && cartData.items[0];
    const total = cartData.total || cartData.total_price || 0;

    const leadData = {
      ...trackingData,
      evento_tipo: 'initiate_checkout',
      produto_id: firstItem ? (firstItem.sku_id || firstItem.variant_id || firstItem.id) : null,
      produto_nome: firstItem ? (firstItem.name || firstItem.product_title || 'Carrinho') : 'Carrinho',
      produto_variante: firstItem ? firstItem.variant_name : null,
      quantidade: firstItem ? firstItem.quantity : 0,
      valor_produto: normalizePrice(total),
      status: 'checkout_iniciado'
    };

    const saved = await saveToSupabase('leads', leadData);

    if (saved) {
      sendPixelEvent('InitiateCheckout', trackingData.event_id, {
        content_name: 'Checkout',
        num_items: cartData.item_count || (cartData.items ? cartData.items.length : 0),
        value: leadData.valor_produto,
        currency: 'BRL'
      });
    }
  }

  // ============================================
  // YAMPI - DETECTAR ADD TO CART
  // ============================================

  function setupYampiTracking() {
    log('🔧 Configurando tracking Yampi...');

    // Método 1: Event listener Yampi
    if (typeof window.YampiCart !== 'undefined') {
      log('✅ Yampi Cart detectado');

      // Interceptar evento de adicionar ao carrinho
      window.addEventListener('yampi.cart.item.added', function(event) {
        log('🎉 Yampi event: cart.item.added', event.detail);
        if (event.detail && event.detail.item) {
          trackAddToCart(event.detail.item);
        }
      });
    }

    // Método 2: MutationObserver no botão de adicionar
    const observeAddToCartButtons = () => {
      const buttons = document.querySelectorAll('[data-yampi-buy-button], .yampi-buy-button, button[name="add"]');

      buttons.forEach(button => {
        if (!button.dataset.gtxTracked) {
          button.dataset.gtxTracked = 'true';

          button.addEventListener('click', async function(e) {
            log('🖱️ Botão Add to Cart clicado');

            // Aguardar um pouco para Yampi processar
            setTimeout(async () => {
              try {
                // Tentar pegar dados do carrinho Yampi
                if (typeof window.YampiCart !== 'undefined' && window.YampiCart.items) {
                  const lastItem = window.YampiCart.items[window.YampiCart.items.length - 1];
                  if (lastItem) {
                    trackAddToCart(lastItem);
                  }
                }
              } catch (error) {
                log('⚠️ Erro ao capturar item do carrinho:', error);
              }
            }, 500);
          });
        }
      });
    };

    // Observar mudanças no DOM (produtos carregados via AJAX)
    const observer = new MutationObserver(() => {
      observeAddToCartButtons();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Executar pela primeira vez
    observeAddToCartButtons();
  }

  // ============================================
  // SHOPIFY PADRÃO - ADD TO CART
  // ============================================

  function setupShopifyTracking() {
    log('🔧 Configurando tracking Shopify padrão...');

    const originalFetch = window.fetch;
    window.fetch = function(...args) {
      const [url, options] = args;

      // Detectar /cart/add.js
      if (url.includes('/cart/add') && options && options.method === 'POST') {
        log('🛒 Shopify Add to Cart detectado');

        return originalFetch.apply(this, args).then(response => {
          response.clone().json().then(data => {
            log('📦 Produto adicionado:', data);
            trackAddToCart(data);
          }).catch(() => {});

          return response;
        });
      }

      return originalFetch.apply(this, args);
    };
  }

  // ============================================
  // RASTREAR LEAD (Formulário Preenchido)
  // ============================================

  async function trackLead(userData) {
    log('📝 Lead detectado (formulário preenchido):', userData);

    const trackingData = await captureTrackingData();

    // Pegar produto do carrinho (se houver)
    let produto = null;
    try {
      if (typeof window.YampiCart !== 'undefined' && window.YampiCart.items && window.YampiCart.items.length > 0) {
        const firstItem = window.YampiCart.items[0];
        produto = {
          id: firstItem.sku_id || firstItem.id,
          nome: firstItem.name || firstItem.product_title,
          variante: firstItem.variant_name,
          quantidade: firstItem.quantity,
          valor: normalizePrice(firstItem.price)
        };
      } else {
        // Fallback: buscar via API Shopify
        const cartResponse = await fetch('/cart.js');
        const cartData = await cartResponse.json();
        if (cartData.items && cartData.items.length > 0) {
          const firstItem = cartData.items[0];
          produto = {
            id: firstItem.variant_id || firstItem.id,
            nome: firstItem.product_title,
            variante: firstItem.variant_title,
            quantidade: firstItem.quantity,
            valor: normalizePrice(firstItem.price)
          };
        }
      }
    } catch (error) {
      log('⚠️ Não foi possível buscar produto do carrinho:', error);
    }

    const leadData = {
      ...trackingData,
      evento_tipo: 'lead',
      nome: userData.nome || userData.name,
      email: userData.email,
      telefone: userData.telefone || userData.phone,
      produto_id: produto ? produto.id : null,
      produto_nome: produto ? produto.nome : 'Checkout',
      produto_variante: produto ? produto.variante : null,
      quantidade: produto ? produto.quantidade : 0,
      valor_produto: produto ? parseFloat(produto.valor) : 0,
      status: 'lead_qualificado'
    };

    const saved = await saveToSupabase('leads', leadData);

    if (saved) {
      sendPixelEvent('Lead', trackingData.event_id, {
        content_name: leadData.nome,
        content_category: 'Lead Qualificado',
        value: leadData.valor_produto,
        currency: 'BRL'
      });

      log('✅ Lead qualificado salvo com sucesso!');
    }
  }

  // ============================================
  // DETECTAR CHECKOUT E CAPTURAR DADOS
  // ============================================

  function setupCheckoutTracking() {
    // Yampi checkout
    if (window.location.href.includes('seguro.deshsbrand.com.br/checkout') ||
        window.location.href.includes('yampi.com.br') ||
        window.location.href.includes('/checkout')) {
      log('💳 Página de checkout Yampi detectada');

      // 1. Rastrear InitiateCheckout (ao carregar)
      setTimeout(async () => {
        try {
          // Tentar pegar dados do carrinho
          if (typeof window.YampiCart !== 'undefined') {
            trackInitiateCheckout(window.YampiCart);
          } else {
            // Fallback: buscar via API Shopify
            const cartResponse = await fetch('/cart.js');
            const cartData = await cartResponse.json();
            trackInitiateCheckout(cartData);
          }
        } catch (error) {
          log('⚠️ Erro ao capturar dados do checkout:', error);
        }
      }, 1000);

      // 2. Detectar preenchimento de formulário
      setupFormTracking();
    }
  }

  // ============================================
  // RASTREAR FORMULÁRIO DO CHECKOUT
  // ============================================

  function setupFormTracking() {
    log('📋 Configurando tracking de formulário...');

    let formData = {
      nome: null,
      email: null,
      telefone: null
    };
    let leadCaptured = false;

    // Método 1: Detectar eventos Yampi
    if (typeof window.Yampi !== 'undefined') {
      log('✅ Yampi object detectado');

      // Event listener para dados do cliente
      window.addEventListener('yampi.checkout.customer.updated', function(event) {
        log('🎉 Yampi event: customer.updated', event.detail);

        if (event.detail && event.detail.customer) {
          const customer = event.detail.customer;
          formData.nome = customer.name || customer.firstName + ' ' + customer.lastName;
          formData.email = customer.email;
          formData.telefone = customer.phone || customer.cellphone;

          if (formData.email && !leadCaptured) {
            leadCaptured = true;
            trackLead(formData);
          }
        }
      });
    }

    // Método 2: Observar mudanças nos campos do formulário
    const observeFormFields = () => {
      // Seletores comuns de formulário Yampi
      const selectors = [
        'input[name="email"]',
        'input[type="email"]',
        'input[id*="email"]',
        'input[name="customer[email]"]',
        '#email',
        '[data-yampi-field="email"]'
      ];

      selectors.forEach(selector => {
        const emailField = document.querySelector(selector);

        if (emailField && !emailField.dataset.gtxTracked) {
          emailField.dataset.gtxTracked = 'true';
          log('✅ Campo de email encontrado:', selector);

          // Detectar quando sai do campo (blur)
          emailField.addEventListener('blur', async function() {
            const email = this.value.trim();

            if (email && email.includes('@') && !leadCaptured) {
              log('📧 Email capturado:', email);
              formData.email = email;

              // Tentar capturar nome e telefone também
              const nameSelectors = [
                'input[name="name"]',
                'input[name="customer[name]"]',
                'input[name="firstName"]',
                'input[id*="name"]',
                '[data-yampi-field="name"]'
              ];

              const phoneSelectors = [
                'input[name="phone"]',
                'input[name="customer[phone]"]',
                'input[name="cellphone"]',
                'input[type="tel"]',
                'input[id*="phone"]',
                '[data-yampi-field="phone"]'
              ];

              nameSelectors.forEach(sel => {
                const nameField = document.querySelector(sel);
                if (nameField && nameField.value) {
                  formData.nome = nameField.value.trim();
                }
              });

              phoneSelectors.forEach(sel => {
                const phoneField = document.querySelector(sel);
                if (phoneField && phoneField.value) {
                  formData.telefone = phoneField.value.trim();
                }
              });

              // Aguardar 1 segundo para garantir que nome/telefone foram preenchidos
              setTimeout(() => {
                if (!leadCaptured) {
                  leadCaptured = true;
                  trackLead(formData);
                }
              }, 1000);
            }
          });

          // Também detectar quando pressiona Enter
          emailField.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
              this.blur();
            }
          });
        }
      });
    };

    // Executar imediatamente
    observeFormFields();

    // Observar mudanças no DOM (campos carregados via AJAX)
    const observer = new MutationObserver(() => {
      observeFormFields();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // ============================================
  // INICIALIZAR
  // ============================================

  function init() {
    log('🚀 GTX Shopify + Yampi Tracking iniciando...');
    log('📍 URL:', window.location.href);
    log('🍪 Cookies:', document.cookie);

    // 1. Rastrear sessão (PageView)
    trackSession();

    // 2. Configurar tracking Yampi
    setupYampiTracking();

    // 3. Configurar tracking Shopify (fallback)
    setupShopifyTracking();

    // 4. Detectar checkout
    setupCheckoutTracking();

    log('✅ GTX Tracking inicializado com sucesso!');
  }

  // ============================================
  // EXECUTAR
  // ============================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Exportar para uso manual
  window.GTX = {
    trackAddToCart,
    trackInitiateCheckout,
    trackLead,
    trackSession,
    getGTXUserID,
    getSessionID
  };

  log('✅ GTX objeto global disponível: window.GTX');

})();
