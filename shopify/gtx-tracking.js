/**
 * GTX - Shopify Server-Side Tracking DESHS
 * Versão: 1.0.0
 * Loja: 9n1yn3-cw.myshopify.com
 *
 * Este código captura eventos de e-commerce e envia para Supabase + Meta Pixel
 */

(function() {
  'use strict';

  // ============================================
  // CONFIGURAÇÕES
  // ============================================

  const GTX_CONFIG = {
    // Supabase
    supabaseUrl: 'https://xxdljaqqczbckxgygvzi.supabase.co',
    supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inh4ZGxqYXFxY3piY2t4Z3lndnppIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwNDU2NjcsImV4cCI6MjA4ODYyMTY2N30.Hw6F_ipd5_QH5VsaYou8r4QmCYJr2lMOsFLVkmKKdPQ',

    // Meta Pixel
    pixelId: '1473524487353625',

    // Debug (false = sem logs no console)
    debug: false
  };

  const log = (...args) => GTX_CONFIG.debug && console.log('[GTX]', ...args);

  // ============================================
  // COOKIES
  // ============================================

  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(';').shift();
    return null;
  }

  function setCookie(name, value, days) {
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
      log('Novo GTX User ID:', uid);
    }
    return uid;
  }

  // ============================================
  // SESSION ID (sessionStorage)
  // ============================================

  function getSessionID() {
    let sessionId = sessionStorage.getItem('_gtx_session_id');
    if (!sessionId) {
      sessionId = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      sessionStorage.setItem('_gtx_session_id', sessionId);
      log('Nova sessão:', sessionId);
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
      return data.ip;
    } catch (error) {
      log('Erro ao buscar IP:', error);
      return null;
    }
  }

  async function getGeolocation(ip) {
    if (!ip) return {};

    try {
      const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,country,regionName,city,countryCode,region`);
      const data = await response.json();

      if (data.status === 'success') {
        return {
          pais: data.country,
          pais_codigo: data.countryCode,
          estado: data.regionName,
          estado_codigo: data.region,
          cidade: data.city
        };
      }
    } catch (error) {
      log('Erro ao buscar geolocalização:', error);
    }

    return {};
  }

  // ============================================
  // CAPTURAR DADOS DE TRACKING
  // ============================================

  async function captureTrackingData() {
    const urlParams = new URLSearchParams(window.location.search);
    const userIP = await getUserIP();
    const geo = await getGeolocation(userIP);

    return {
      // IDs
      gtx_uid: getGTXUserID(),
      session_id: getSessionID(),

      // Cookies Meta
      fbp: getCookie('_fbp'),
      fbc: getCookie('_fbc'),

      // Google
      gclid: urlParams.get('gclid'),

      // Event ID único
      event_id: 'evt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),

      // UTMs
      utm_source: urlParams.get('utm_source'),
      utm_medium: urlParams.get('utm_medium'),
      utm_campaign: urlParams.get('utm_campaign'),
      utm_content: urlParams.get('utm_content'),
      utm_term: urlParams.get('utm_term'),

      // Dados técnicos
      user_agent: navigator.userAgent,
      ip_address: userIP,
      url_origem: window.location.href,

      // Geolocalização
      ...geo
    };
  }

  // ============================================
  // SALVAR NO SUPABASE
  // ============================================

  async function saveToSupabase(table, data) {
    try {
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
        throw new Error(`HTTP ${response.status}`);
      }

      const result = await response.json();
      log(`✅ Salvo em ${table}:`, result);
      return result[0];

    } catch (error) {
      console.error(`[GTX] Erro ao salvar em ${table}:`, error);
      return null;
    }
  }

  // ============================================
  // ENVIAR EVENTO PARA META PIXEL
  // ============================================

  function sendPixelEvent(eventName, eventID, params = {}) {
    if (typeof fbq === 'function') {
      fbq('track', eventName, params, { eventID: eventID });
      log(`📊 Pixel Event: ${eventName}`, eventID);
    }
  }

  // ============================================
  // RASTREAR SESSÃO (Page View)
  // ============================================

  async function trackSession() {
    const trackingData = await captureTrackingData();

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

    // PageView no Pixel
    sendPixelEvent('PageView', trackingData.event_id);
  }

  // ============================================
  // RASTREAR ADD TO CART
  // ============================================

  async function trackAddToCart(product) {
    const trackingData = await captureTrackingData();

    const leadData = {
      ...trackingData,
      evento_tipo: 'add_to_cart',
      produto_id: product.id || product.variant_id,
      produto_nome: product.title || product.product_title,
      produto_variante: product.variant_title,
      quantidade: product.quantity || 1,
      valor_produto: parseFloat(product.price) / 100,
      status: 'novo'
    };

    const saved = await saveToSupabase('leads', leadData);

    // AddToCart no Pixel
    if (saved) {
      sendPixelEvent('AddToCart', trackingData.event_id, {
        content_name: product.title || product.product_title,
        content_ids: [product.id || product.variant_id],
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
    const trackingData = await captureTrackingData();

    const firstItem = cartData.items && cartData.items[0];

    const leadData = {
      ...trackingData,
      evento_tipo: 'initiate_checkout',
      produto_id: firstItem ? firstItem.variant_id : null,
      produto_nome: firstItem ? firstItem.product_title : 'Carrinho',
      produto_variante: firstItem ? firstItem.variant_title : null,
      quantidade: firstItem ? firstItem.quantity : 0,
      valor_produto: cartData.total_price ? parseFloat(cartData.total_price) / 100 : 0,
      status: 'checkout_iniciado'
    };

    const saved = await saveToSupabase('leads', leadData);

    // InitiateCheckout no Pixel
    if (saved) {
      sendPixelEvent('InitiateCheckout', trackingData.event_id, {
        content_name: 'Checkout',
        num_items: cartData.item_count || 0,
        value: leadData.valor_produto,
        currency: 'BRL'
      });
    }
  }

  // ============================================
  // INICIALIZAR TRACKING
  // ============================================

  function init() {
    log('🚀 GTX Shopify Tracking inicializado');

    // Rastrear sessão
    trackSession();

    // ============================================
    // INTERCEPTAR ADD TO CART (Shopify Ajax API)
    // ============================================

    const originalFetch = window.fetch;
    window.fetch = function(...args) {
      const [url, options] = args;

      // Detectar /cart/add.js
      if (url.includes('/cart/add') && options && options.method === 'POST') {
        log('🛒 Add to Cart detectado');

        return originalFetch.apply(this, args).then(response => {
          response.clone().json().then(data => {
            log('Produto adicionado:', data);
            trackAddToCart(data);
          }).catch(() => {});

          return response;
        });
      }

      return originalFetch.apply(this, args);
    };

    // ============================================
    // DETECTAR CHECKOUT
    // ============================================

    if (window.location.pathname.includes('/checkout')) {
      log('💳 Checkout detectado');

      fetch('/cart.js')
        .then(res => res.json())
        .then(cartData => {
          log('Dados do carrinho:', cartData);
          trackInitiateCheckout(cartData);
        })
        .catch(error => log('Erro ao buscar carrinho:', error));
    }
  }

  // ============================================
  // EXECUTAR
  // ============================================

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Exportar para uso manual (se necessário)
  window.GTX = {
    trackAddToCart,
    trackInitiateCheckout,
    trackSession
  };

})();
