import { SiteData } from '../types';
import { POPULAR_PRODUCT_SKUS } from '../components/PopularProductsCarousel';
import {
  EMBEDDED_FAVICON,
  EMBEDDED_FAVICON_32,
  EMBEDDED_FAVICON_SVG,
  OG_BRAND_IMAGE_PATH,
  resolveSiteTexts
} from '../data/defaultSiteData';
import { resolveLogoSrc, sanitizePersistentMediaUrl } from './helpers';

async function toInlineDataUrl(src: string): Promise<string> {
  const clean = sanitizePersistentMediaUrl(src);
  if (!clean || clean.startsWith('data:')) return clean;
  try {
    const res = await fetch(clean);
    if (!res.ok) return clean;
    const blob = await res.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve((reader.result as string) || clean);
      reader.onerror = () => resolve(clean);
      reader.readAsDataURL(blob);
    });
  } catch {
    return clean;
  }
}

export async function downloadUpdatedSiteHtml(siteData: SiteData): Promise<void> {
  const [
    resolvedLogo,
    resolvedOgImage,
    resolvedAboutImage,
    resolvedCarousel,
    resolvedPromotional,
    resolvedCatalogImage,
    resolvedProducts
  ] = await Promise.all([
    toInlineDataUrl(resolveLogoSrc(siteData.logoDataUrl)),
    toInlineDataUrl(OG_BRAND_IMAGE_PATH),
    siteData.aboutUsImage ? toInlineDataUrl(siteData.aboutUsImage) : Promise.resolve(''),
    Promise.all(
      (siteData.banners?.carousel || []).map(async (s) => ({
        ...s,
        image: s.image ? await toInlineDataUrl(s.image) : ''
      }))
    ),
    Promise.all(
      (siteData.banners?.promotional || []).map(async (b) => ({
        ...b,
        image: b.image ? await toInlineDataUrl(b.image) : ''
      }))
    ),
    siteData.banners?.catalog?.image
      ? toInlineDataUrl(siteData.banners.catalog.image)
      : Promise.resolve(''),
    Promise.all(
      (siteData.products || []).map(async (p) => ({
        ...p,
        image: p.image ? await toInlineDataUrl(p.image) : ''
      }))
    )
  ]);

  const exportedAt = Math.max(Date.now(), Number(siteData.updatedAt || 0));
  const payloadData: SiteData = {
    ...siteData,
    updatedAt: exportedAt,
    logoDataUrl: resolvedLogo,
    aboutUsImage: resolvedAboutImage,
    products: resolvedProducts,
    siteTexts: resolveSiteTexts(siteData),
    banners: {
      ...siteData.banners,
      carousel: resolvedCarousel,
      promotional: resolvedPromotional,
      catalog: {
        ...siteData.banners.catalog,
        image: resolvedCatalogImage
      }
    }
  };

  const serializedJson = JSON.stringify(payloadData).replace(/<\/script>/gi, '<\\/script>');
  const safeOgImage = resolvedOgImage || EMBEDDED_FAVICON;
  const schemaJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': ['WholesaleStore', 'LocalBusiness'],
    name: 'FaberMinas Distribuidora',
    alternateName: ['Faberminas', 'FaberMinas'],
    legalName: 'FaberMinas Distribuidora',
    taxID: payloadData.cnpj || '27.424.764/0001-60',
    description:
      'Distribuidora de materiais hospitalares, imobilização, curativos, fraldas infantis e geriátricas, absorventes pós-operatórios e descartáveis clínicos em Belo Horizonte e Região Metropolitana.',
    image: safeOgImage,
    telephone: '+55-31-3333-4455',
    email: payloadData.email || 'contato@faberminas.com.br',
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'R. dos Arquitetos, 408 — Alípio de Melo',
      addressLocality: 'Belo Horizonte',
      addressRegion: 'MG',
      postalCode: '30840-160',
      addressCountry: 'BR'
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: -19.8878,
      longitude: -44.0005
    },
    openingHours: 'Mo-Fr 08:00-18:00',
    areaServed: 'Belo Horizonte e Região Metropolitana',
    keywords:
      'material hospitalar bh, suprimentos hospitalares belo horizonte, colar cervical, tala metalica, splint intranasal, malha tubular, fralda geriatrica, fralda neonatal, absorvente pos operatorio, touca tnt descartavel, faberminas'
  }).replace(/<\/script>/gi, '<\\/script>');

  const html = `<!doctype html>
<html lang="pt-BR" class="scroll-smooth">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#004d61" />
  <meta name="color-scheme" content="light only" />

  <!-- SEO Principal & Indexação Local -->
  <title>Faberminas</title>
  <meta name="description" content="Distribuidora de materiais hospitalares, imobilização, curativos, fraldas infantis e geriátricas, absorventes pós-operatórios e descartáveis clínicos em BH e Região Metropolitana." />
  <meta name="keywords" content="material hospitalar bh, suprimentos hospitalares belo horizonte, distribuidora material hospitalar, colar cervical, tala metalica, splint intranasal, malha tubular, meia termica hospitalar, fralda geriatrica, fralda neonatal, fralda infantil, absorvente pos operatorio, touca tnt descartavel, berco isopor ampolas, caixa termica isopor, mamadeira hospitalar, bico silicone neonatal, faberminas" />
  <meta name="robots" content="index, follow" />
  <meta name="author" content="FaberMinas Distribuidora" />
  <meta name="geo.region" content="BR-MG" />
  <meta name="geo.placename" content="Belo Horizonte" />
  <meta name="geo.position" content="-19.8878;-44.0005" />
  <meta name="ICBM" content="-19.8878, -44.0005" />

  <!-- Open Graph / WhatsApp / Redes Sociais -->
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="FaberMinas" />
  <meta property="og:title" content="FaberMinas | Distribuidora de Materiais de Limpeza, Higiene e Descartáveis em BH" />
  <meta property="og:description" content="Distribuidora de materiais de limpeza, higiene e descartáveis em BH e Região Metropolitana. Atacado e varejo para CNPJ e CPF com entrega própria rápida." />
  <meta property="og:locale" content="pt_BR" />
  <meta property="og:image" content="${safeOgImage}" />
  <meta property="og:image:alt" content="FaberMinas — Materiais de Limpeza, Higiene e Descartáveis em Belo Horizonte" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="FaberMinas | Distribuidora de Materiais de Limpeza, Higiene e Descartáveis em BH" />
  <meta name="twitter:description" content="Distribuidora de materiais de limpeza, higiene e descartáveis em BH e Região Metropolitana. Atacado e varejo para CNPJ e CPF com entrega própria rápida." />
  <meta name="twitter:image" content="${safeOgImage}" />

  <!-- Favicon Multi-Formato Padronizado -->
  <link rel="icon" type="image/svg+xml" href="${EMBEDDED_FAVICON_SVG}" />
  <link rel="icon" type="image/png" sizes="32x32" href="${EMBEDDED_FAVICON_32}" />
  <link rel="shortcut icon" href="${EMBEDDED_FAVICON_32}" />
  <link rel="apple-touch-icon" sizes="180x180" href="${EMBEDDED_FAVICON}" />

  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script type="application/ld+json">${schemaJson}</script>
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = { theme: { extend: { fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] } } } };
  </script>
  <style>
    :root { color-scheme: light only; }
    html, body { color-scheme: light only; forced-color-adjust: none; font-family: 'Inter', system-ui, sans-serif; background: #fff; color: #1e293b; overflow-x: clip; scroll-padding-top: 84px; }
    section[id] { scroll-margin-top: 84px; }
    @media (min-width: 768px) { html, body { scroll-padding-top: 128px; } section[id] { scroll-margin-top: 128px; } }
    .bg-brand-depth {
      background-color: #004d61;
      background-image: radial-gradient(ellipse 68% 62% at 100% 0%, rgba(0,210,255,0.14) 0%, rgba(0,77,97,0) 62%), radial-gradient(ellipse 58% 54% at 0% 100%, rgba(0,43,54,0.72) 0%, rgba(0,77,97,0) 68%), linear-gradient(140deg, #003a49 0%, #004d61 52%, #003644 100%);
    }
    .bg-surface-depth {
      background-color: #F8FAFC;
      background-image: radial-gradient(ellipse 55% 48% at 100% 0%, rgba(0,77,97,0.055) 0%, rgba(248,250,252,0) 68%), radial-gradient(ellipse 50% 45% at 0% 100%, rgba(0,210,255,0.045) 0%, rgba(248,250,252,0) 65%);
    }
    .hairline-cyan-top {
      background-image: linear-gradient(90deg, rgba(0,210,255,0) 0%, rgba(0,210,255,0.42) 50%, rgba(0,210,255,0) 100%);
    }
    .hairline-cyan-soft {
      background-image: linear-gradient(90deg, rgba(0,77,97,0) 0%, rgba(0,210,255,0.35) 50%, rgba(0,77,97,0) 100%);
    }
    .nav-dropdown-panel { display: none; opacity: 0; transform: translateY(6px); pointer-events: none; transition: opacity .18s ease, transform .18s ease; }
    .nav-dropdown-group.is-open .nav-dropdown-panel { display: block; opacity: 1; transform: translateY(0); pointer-events: auto; }
    .nav-dropdown-group.is-open .nav-chevron { transform: rotate(180deg); }
    .sidebar-scroll { scrollbar-width: thin; scrollbar-color: rgba(0,77,97,0.35) transparent; }
    .sidebar-scroll::-webkit-scrollbar { width: 6px; }
    .sidebar-scroll::-webkit-scrollbar-thumb { background-color: rgba(0,77,97,0.3); border-radius: 9999px; }
    .svg-room-zone { cursor: pointer; touch-action: manipulation; transition: transform .25s ease, filter .25s ease; }
    .svg-room-zone:hover { transform: translateY(-4px); filter: drop-shadow(0 10px 16px rgba(0,77,97,0.22)); }
    .svg-room-zone:hover .room-floor { fill: #004d61; fill-opacity: 0.14; stroke: #004d61; stroke-width: 2.5; }
    .fm-no-scrollbar { scrollbar-width: none; -ms-overflow-style: none; }
    .fm-no-scrollbar::-webkit-scrollbar { display: none; }
  </style>
  <script id="initial-site-data">
    const INITIAL_SITE_DATA = ${serializedJson};
    window.__FABERMINAS_SITE_DATA__ = INITIAL_SITE_DATA;
  </script>
</head>
<body class="bg-white text-slate-800 antialiased selection:bg-[#004d61] selection:text-white">
  <div id="app"></div>
  <div id="portal-root"></div>
  <script>
    (function () {
      const STORAGE_KEY = 'faberminas_site_data_v7';
      const BASE_DATA = INITIAL_SITE_DATA;
      let SITE_DATA = BASE_DATA;
      try {
        const localRaw = localStorage.getItem(STORAGE_KEY);
        if (localRaw) {
          const parsed = JSON.parse(localRaw);
          if (parsed && (!BASE_DATA.updatedAt || (parsed.updatedAt && parsed.updatedAt > BASE_DATA.updatedAt))) {
            SITE_DATA = Object.assign({}, BASE_DATA, parsed);
          }
        }
      } catch (e) {}

      function norm(s) {
        return String(s || '').toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
      }

      const SUBTYPE_FILTERS = [
        { id: 'fralda', label: 'Fraldas', test: n => /\\bfralda\\b/.test(n) },
        { id: 'absorvente', label: 'Absorventes', test: n => /\\babsorvente\\b/.test(n) },
        { id: 'avental-touca', label: 'Aventais & Toucas TNT', test: n => /\\b(avental|touca)\\b/.test(n) },
        { id: 'compressa', label: 'Compressas & Curativos', test: n => /\\b(compressa|malha tubular)\\b/.test(n) },
        { id: 'mamadeira-bico', label: 'Mamadeiras & Bicos', test: n => /^(mamadeira|bico|chupeta)\\b/.test(n) },
        { id: 'tala-colar', label: 'Talas & Colares Cervicais', test: n => /\\b(tala|colar|splint)\\b/.test(n) },
        { id: 'gelo-isopor', label: 'Gelo Rígido & Isopor', test: n => /\\b(gelo|isopor)\\b/.test(n) }
      ];

      let quoteCart = [];
      let route = window.location.hash || '#/inicio';
      let activeCat = 'todos';
      let activeRoom = 'todos';
      let activeSeg = 'todos';
      let activeSubType = 'todos';
      let searchQuery = '';
      let slideIdx = 0;
      let currentPage = 1;
      let drawerOpen = false;
      let mobileMenuOpen = false;
      let subTypesOpen = false;
      let modalRoomId = null;
      let detailProductId = null;
      let detailQty = 1;
      let detailTab = 'todos';
      let zoomImage = null;
      let zoomActive = false;
      let zoomOriginX = 50;
      let zoomOriginY = 50;
      const ZOOM_ICON_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';
      const ZOOM_OUT_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>';

      function esc(str) {
        return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      }
      function digits(s) { return String(s || '').replace(/\\D/g, ''); }

      let bodyLockActive = false;
      let bodyLockScrollY = 0;
      function syncBodyLock() {
        var shouldLock = Boolean(drawerOpen || modalRoomId || detailProductId || zoomImage);
        var html = document.documentElement;
        var body = document.body;
        if (shouldLock && !bodyLockActive) {
          bodyLockActive = true;
          bodyLockScrollY = window.scrollY || html.scrollTop || 0;
          var sbw = Math.max(0, window.innerWidth - html.clientWidth);
          html.style.overflow = 'hidden';
          html.style.overscrollBehavior = 'none';
          body.style.overflow = 'hidden';
          body.style.overscrollBehavior = 'none';
          body.style.position = 'fixed';
          body.style.top = '-' + bodyLockScrollY + 'px';
          body.style.left = '0';
          body.style.right = '0';
          body.style.width = '100%';
          if (sbw > 0) body.style.paddingRight = sbw + 'px';
        } else if (!shouldLock && bodyLockActive) {
          bodyLockActive = false;
          html.style.overflow = '';
          html.style.overscrollBehavior = '';
          body.style.overflow = '';
          body.style.overscrollBehavior = '';
          body.style.position = '';
          body.style.top = '';
          body.style.left = '';
          body.style.right = '';
          body.style.width = '';
          body.style.paddingRight = '';
          var prevSB = html.style.scrollBehavior;
          html.style.scrollBehavior = 'auto';
          window.scrollTo(0, bodyLockScrollY);
          html.style.scrollBehavior = prevSB;
        }
      }

      window.__openProductZoom = function (id) {
        var p = SITE_DATA.products.find(function (x) { return x.id === id; });
        if (!p || !p.image) return;
        zoomImage = { src: p.image, alt: p.name || 'Produto Faberminas' };
        zoomActive = false;
        zoomOriginX = 50;
        zoomOriginY = 50;
        render();
      };
      window.__openAboutZoom = function () {
        if (!SITE_DATA.aboutUsImage) return;
        zoomImage = { src: SITE_DATA.aboutUsImage, alt: SITE_DATA.aboutUsTitle || 'Sobre a Faberminas' };
        zoomActive = false;
        zoomOriginX = 50;
        zoomOriginY = 50;
        render();
      };
      window.__closeImageZoom = function () {
        zoomImage = null;
        zoomActive = false;
        render();
      };
      function updateZoomDom() {
        var img = document.getElementById('fm-zoom-img');
        var btn = document.getElementById('fm-zoom-btn');
        var hint = document.getElementById('fm-zoom-hint');
        if (img) {
          img.style.transformOrigin = zoomOriginX + '% ' + zoomOriginY + '%';
          img.style.transform = zoomActive ? 'scale(2.2)' : 'scale(1)';
          img.style.cursor = zoomActive ? 'zoom-out' : 'zoom-in';
        }
        if (btn) btn.innerHTML = zoomActive ? ZOOM_OUT_SVG + '<span>Reduzir</span>' : ZOOM_ICON_SVG + '<span>Ampliar</span>';
        if (hint) hint.innerHTML = zoomActive ? ZOOM_OUT_SVG + '<span>Clique para tirar o zoom</span>' : ZOOM_ICON_SVG + '<span>Clique na foto para ampliar</span>';
      }
      window.__toggleZoomAt = function (e) {
        if (e) e.stopPropagation();
        var stage = document.getElementById('fm-zoom-stage');
        if (!zoomActive && e && stage) {
          var r = stage.getBoundingClientRect();
          if (r.width && r.height) {
            zoomOriginX = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
            zoomOriginY = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
          }
          zoomActive = true;
        } else {
          zoomActive = !zoomActive;
          if (!zoomActive) { zoomOriginX = 50; zoomOriginY = 50; }
        }
        updateZoomDom();
      };
      window.__moveZoom = function (e) {
        if (!zoomActive) return;
        var stage = document.getElementById('fm-zoom-stage');
        if (!stage) return;
        var r = stage.getBoundingClientRect();
        if (r.width && r.height) {
          zoomOriginX = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
          zoomOriginY = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
          var img = document.getElementById('fm-zoom-img');
          if (img) img.style.transformOrigin = zoomOriginX + '% ' + zoomOriginY + '%';
        }
      };
      function renderImageZoomLightbox() {
        if (!zoomImage) return '';
        return '<div onclick="window.__closeImageZoom()" role="dialog" aria-modal="true" style="position:fixed;inset:0;z-index:10050;backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;overscroll-behavior:none;touch-action:none" class="bg-slate-950/85 p-3 sm:p-6">' +
          '<div onclick="event.stopPropagation()" class="w-full max-w-5xl flex items-center justify-between gap-3 mb-3 text-white">' +
            '<p class="text-sm sm:text-base font-semibold truncate">' + esc(zoomImage.alt) + '</p>' +
            '<div class="flex items-center gap-2 shrink-0">' +
              '<button id="fm-zoom-btn" type="button" onclick="window.__toggleZoomAt(event)" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs sm:text-sm font-semibold cursor-pointer">' + ZOOM_ICON_SVG + '<span>Ampliar</span></button>' +
              '<button type="button" onclick="window.__closeImageZoom()" aria-label="Fechar visualização" class="w-10 h-10 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-lg cursor-pointer">×</button>' +
            '</div>' +
          '</div>' +
          '<div id="fm-zoom-stage" onclick="event.stopPropagation()" onmousemove="window.__moveZoom(event)" style="height:min(78vh,720px)" class="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-white/20 overflow-hidden flex items-center justify-center p-3 sm:p-6">' +
            '<img id="fm-zoom-img" src="' + esc(zoomImage.src) + '" alt="' + esc(zoomImage.alt) + '" draggable="false" onclick="window.__toggleZoomAt(event)" style="transform-origin:' + zoomOriginX + '% ' + zoomOriginY + '%;transform:' + (zoomActive ? 'scale(2.2)' : 'scale(1)') + ';cursor:' + (zoomActive ? 'zoom-out' : 'zoom-in') + ';transition:transform .2s ease-out" class="max-w-full max-h-full w-auto h-auto object-contain select-none" />' +
            '<button id="fm-zoom-hint" type="button" onclick="window.__toggleZoomAt(event)" class="absolute bottom-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#004d61]/90 hover:bg-[#003a49] text-white text-xs font-medium shadow-lg cursor-pointer whitespace-nowrap">' + ZOOM_ICON_SVG + '<span>Clique na foto para ampliar</span></button>' +
          '</div>' +
        '</div>';
      }

      function parseHash() {
        const h = window.location.hash || '#/inicio';
        route = h;
        if (h.startsWith('#/produtos')) {
          const qs = h.split('?')[1] || '';
          const params = new URLSearchParams(qs);
          activeCat = params.get('cat') || 'todos';
          activeRoom = params.get('room') || 'todos';
          activeSeg = params.get('seg') || 'todos';
        }
      }

      window.goCatalog = function (cat, room, seg) {
        activeCat = cat || 'todos';
        activeRoom = room || 'todos';
        activeSeg = seg || 'todos';
        activeSubType = 'todos';
        currentPage = 1;
        const p = new URLSearchParams();
        if (activeCat !== 'todos') p.set('cat', activeCat);
        if (activeRoom !== 'todos') p.set('room', activeRoom);
        if (activeSeg !== 'todos') p.set('seg', activeSeg);
        window.location.hash = '#/produtos' + (p.toString() ? '?' + p.toString() : '');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      window.goHomeSection = function (secId) {
        window.location.hash = '#/inicio';
        setTimeout(function () {
          requestAnimationFrame(function () {
            if (secId) {
              var el = document.getElementById(secId);
              if (el) {
                var headerEl = document.querySelector('header');
                var headerHeight = headerEl ? Math.ceil(headerEl.getBoundingClientRect().height) : 0;
                var docTop = 0;
                var node = el;
                while (node) {
                  docTop += node.offsetTop || 0;
                  node = node.offsetParent;
                }
                window.scrollTo({ top: Math.max(0, docTop - headerHeight), behavior: 'smooth' });
                return;
              }
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          });
        }, 90);
      };

      window.handleTargetLink = function (url) {
        if (!url || url.startsWith('#/produtos')) {
          const qs = (url || '').split('?')[1] || '';
          const params = new URLSearchParams(qs);
          window.goCatalog(params.get('cat') || 'todos', params.get('room') || 'todos', params.get('seg') || 'todos');
        } else if (url.startsWith('#')) {
          window.goHomeSection(url.replace(/^#/, ''));
        } else {
          var a = document.createElement('a');
          a.href = url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.click();
        }
      };

      window.addToQuote = function (id, qty) {
        const p = SITE_DATA.products.find(x => x.id === id);
        if (!p) return;
        const minQty = Math.max(1, Number(p.qtdMinima) || 1);
        const found = quoteCart.find(x => x.id === id);
        if (found) {
          found.qtdMinima = minQty;
          found.qty = Math.max(minQty, found.qty + (qty !== undefined ? Math.max(1, qty) : 1));
        } else {
          quoteCart.push({
            id: p.id,
            sku: p.sku || '',
            name: p.name,
            spec: p.spec,
            measures: p.measures || '',
            qtdMinima: minQty,
            qty: Math.max(minQty, qty || minQty)
          });
        }
        render();
      };

      window.bulkAddRoom = function (roomId) {
        const items = SITE_DATA.products.filter(p => Array.isArray(p.rooms) && p.rooms.includes(roomId));
        items.forEach(p => {
          const minQty = Math.max(1, Number(p.qtdMinima) || 1);
          const found = quoteCart.find(x => x.id === p.id);
          if (found) found.qty = Math.max(minQty, found.qty + 1);
          else quoteCart.push({ id: p.id, sku: p.sku || '', name: p.name, spec: p.spec, measures: p.measures || '', qtdMinima: minQty, qty: minQty });
        });
        modalRoomId = null;
        drawerOpen = true;
        render();
      };

      window.changeQty = function (id, delta) {
        quoteCart = quoteCart.map(x => {
          if (x.id !== id) return x;
          const minQty = Math.max(1, Number(x.qtdMinima) || 1);
          return Object.assign({}, x, { qty: Math.max(minQty, x.qty + delta) });
        });
        render();
      };

      window.removeFromQuote = function (id) {
        quoteCart = quoteCart.filter(x => x.id !== id);
        render();
      };

      function slugify(s) {
        return String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      }
      function productSlug(p) {
        const ns = slugify(p.name || '');
        const ss = slugify(p.sku || '');
        if (ns && ss) return ns + '-' + ss;
        if (ss) return ss;
        return (ns ? ns + '-' : '') + p.id;
      }
      function findProductByParam(param) {
        let dec = param || '';
        try { dec = decodeURIComponent(dec); } catch (e) {}
        const low = dec.trim().toLowerCase();
        const sl = slugify(low);
        return SITE_DATA.products.find(p => productSlug(p) === sl) ||
          SITE_DATA.products.find(p => p.sku && (String(p.sku).toLowerCase() === low || slugify(p.sku) === sl)) ||
          (/^\\d+$/.test(low) ? SITE_DATA.products.find(p => p.id === Number(low)) : null) || null;
      }
      var TEXTS = SITE_DATA.siteTexts || {};
      var T_HDR = TEXTS.header || {};
      var T_DRW = TEXTS.quoteDrawer || {};
      var T_HOME = TEXTS.home || {};
      var T_CAT = TEXTS.catalog || {};
      var T_PROD = TEXTS.productPage || {};
      var T_FTR = TEXTS.footer || {};
      var T_BOT = TEXTS.chatbot || {};
      var T_WA = TEXTS.whatsappTemplates || {};
      var T_FAQS = Array.isArray(TEXTS.faqItems) && TEXTS.faqItems.length ? TEXTS.faqItems : [];

      function fmtWa(tpl, vars) {
        return String(tpl || '').replace(/\\{([a-zA-Z0-9_]+)\\}/g, function (_, k) {
          return vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : '';
        }).replace(/\\s*\\(SKU:\\s*\\)/gi, '').replace(/\\s*\\[\\s*\\]\\s*/g, ' ').replace(/[ \\t]{2,}/g, ' ').trim();
      }

      window.__openFaqIdx = null;
      window.__toggleFaq = function (idx) {
        window.__openFaqIdx = window.__openFaqIdx === idx ? null : idx;
        render();
      };

      var chatOpen = false;
      var chatMsgs = [{ sender: 'bot', text: T_BOT.greeting || 'Olá! Como posso ajudar você hoje?' }];
      function toggleChat() { chatOpen = !chatOpen; render(); }
      window.__toggleChat = toggleChat;
      var T_RULES = Array.isArray(TEXTS.chatbotRules) && TEXTS.chatbotRules.length
        ? TEXTS.chatbotRules.filter(function (r) { return r && r.answer; })
        : [
            { id: 'rule-1', label: T_BOT.quickReply1Label || 'Frete e Entrega em BH', keywords: 'frete, entrega, prazo, bh, belo horizonte, regiao, retirada', answer: T_BOT.quickReply1Answer || '', showQuickButton: true },
            { id: 'rule-2', label: T_BOT.quickReply2Label || 'Como fazer cotação (CNPJ/CPF)', keywords: 'cnpj, cpf, cotacao, orcamento, preco, valor, nota fiscal, nf', answer: T_BOT.quickReply2Answer || '', showQuickButton: true },
            { id: 'rule-3', label: T_BOT.quickReply3Label || 'Produtos Hospitalares / Splint', keywords: 'splint, tala, colar, hospital, fralda, absorvente, curativo, descartavel, produto, estoque', answer: T_BOT.quickReply3Answer || '', showQuickButton: true },
            { id: 'rule-4', label: T_BOT.quickReply4Label || 'Falar no WhatsApp', keywords: 'whats, zap, telefone, contato, atendente, falar, endereco, horario', answer: T_BOT.quickReply4Answer || '', showQuickButton: true }
          ];
      var CHAT_QUICK_REPLIES = T_RULES.filter(function (r) { return r.showQuickButton !== false && (r.label || '').trim(); });
      var CHAT_STOP = { a:1,o:1,os:1,as:1,de:1,da:1,do:1,das:1,dos:1,e:1,ou:1,em:1,no:1,na:1,um:1,uma:1,para:1,pra:1,por:1,com:1,sem:1,que:1,qual:1,como:1,onde:1,voce:1,voces:1,tem:1,ter:1,faz:1,quero:1,queria:1,gostaria:1,preciso:1,saber:1,sobre:1,pode:1,mais:1,muito:1,isso:1,aqui:1,nao:1,sim:1,bom:1,boa:1,oi:1,ola:1,ajuda:1,favor:1 };
      function chatToks(s) {
        return norm(s).replace(/[^a-z0-9\\s/-]+/g, ' ').split(/[\\s/-]+/).filter(function (t) { return t.length >= 2 && !CHAT_STOP[t]; });
      }
      function matchSmartReply(raw) {
        var nq = norm(raw).replace(/[^a-z0-9\\s/-]+/g, ' ').replace(/\\s+/g, ' ').trim();
        if (!nq) return { text: T_BOT.greeting || 'Olá!', cta: false };
        if (/^(oi+|ola+|opa+|bom dia|boa tarde|boa noite|tudo bem|td bem|e ai|hello|hi)[\\s!.,?]*$/.test(nq)) {
          return { text: (T_BOT.greeting || 'Olá!') + '\\n\\nVocê pode perguntar sobre entrega, CNPJ/CPF, horários, pagamento ou o nome de um produto!', cta: false };
        }
        var toks = chatToks(raw);
        var best = null, bestScore = 0;
        T_RULES.forEach(function (r) {
          var score = 0;
          var kws = String(r.keywords || '').split(/[,;\\n]+/).map(function (k) { return norm(k).replace(/[^a-z0-9\\s/-]+/g, ' ').trim(); }).filter(Boolean);
          kws.forEach(function (kw) {
            if (kw.indexOf(' ') >= 0) {
              if (nq.indexOf(kw) >= 0) score += 12;
            } else {
              var re = new RegExp('(^|\\\\s)' + kw + '(\\\\s|$)');
              if (re.test(nq)) score += 7;
              else if (kw.length >= 4) {
                var pref = kw.slice(0, Math.min(kw.length, 5));
                if (toks.some(function (t) { return t.indexOf(pref) === 0 || (t.length >= 4 && kw.indexOf(t.slice(0, Math.min(t.length, 5))) === 0); })) score += 4;
              } else if (kw.length >= 5 && nq.indexOf(kw) >= 0) score += 3;
            }
          });
          chatToks(r.label || '').forEach(function (lt) {
            if (lt.length >= 4 && toks.some(function (t) { return t === lt || (t.length >= 4 && lt.indexOf(t) === 0); })) score += 2;
          });
          if (score > bestScore) { bestScore = score; best = r; }
        });
        var specToks = toks.filter(function (t) { return t.length >= 3 && !/^(frete|entrega|prazo|cnpj|cpf|cotacao|orcamento|preco|valor|comprar|whats|whatsapp|zap|telefone|endereco|horario|pagamento|boleto|pix|nota|fiscal|retirada|loja|bh|produto|produtos|material|hospitalar|catalogo|estoque|site)$/.test(t); });
        var prodHits = [];
        if (specToks.length) {
          SITE_DATA.products.forEach(function (p) {
            var sn = norm(p.sku || ''), nn = norm(p.name || ''), sp = norm(p.spec || ''), sc = 0, mc = 0;
            if (sn && sn.length >= 3 && nq.indexOf(sn) >= 0) sc += 20;
            specToks.forEach(function (t) { if (nn.indexOf(t) >= 0) { sc += 5; mc++; } else if (t.length >= 4 && sp.indexOf(t) >= 0) { sc += 2; mc++; } });
            if (sc >= 5 && mc > 0) prodHits.push({ p: p, sc: sc });
          });
          prodHits.sort(function (a, b) { return b.sc - a.sc || a.p.id - b.p.id; });
          prodHits = prodHits.slice(0, 3).map(function (x) { return x.p; });
        }
        if (prodHits.length && bestScore < 10) {
          var plist = prodHits.map(function (p) { return '• ' + p.name + (p.sku ? ' (SKU: ' + p.sku + ')' : ''); }).join('\\n');
          return { text: 'Encontrei estes itens no nosso catálogo:\\n' + plist + (best && bestScore >= 4 ? '\\n\\n' + best.answer : '') + '\\n\\nClique abaixo para confirmar disponibilidade e valores pelo WhatsApp.', cta: true, prods: prodHits };
        }
        if (best && bestScore >= 4) {
          var addon = prodHits.length ? '\\n\\nItens relacionados encontrados:\\n' + prodHits.map(function (p) { return '• ' + p.name + (p.sku ? ' (SKU: ' + p.sku + ')' : ''); }).join('\\n') : '';
          return { text: best.answer + addon, cta: true, prods: prodHits };
        }
        return { text: T_BOT.fallbackReply || 'Posso te ajudar melhor pelo WhatsApp!', cta: true };
      }
      window.__chatQuickReply = function (idx) {
        var rule = CHAT_QUICK_REPLIES[idx];
        if (!rule) return;
        chatMsgs.push({ sender: 'user', text: rule.label });
        chatMsgs.push({ sender: 'bot', text: rule.answer, cta: true });
        render();
        var body = document.getElementById('fm-chat-body');
        if (body) body.scrollTop = body.scrollHeight;
      };
      window.__chatSubmit = function (e) {
        e.preventDefault();
        var inp = document.getElementById('fm-chat-input');
        if (!inp) return;
        var val = inp.value.trim();
        if (!val) return;
        var res = matchSmartReply(val);
        chatMsgs.push({ sender: 'user', text: val });
        chatMsgs.push({ sender: 'bot', text: res.text, cta: res.cta, qText: val, prods: res.prods });
        render();
        var body = document.getElementById('fm-chat-body');
        if (body) body.scrollTop = body.scrollHeight;
      };
      window.__shareProduct = function (title, text) {
        var url = window.location.href;
        if (navigator.share) {
          navigator.share({ title: title, text: text, url: url }).catch(function () {});
          return;
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).catch(function () {});
        } else {
          var ta = document.createElement('textarea');
          ta.value = url; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (err) {}
          document.body.removeChild(ta);
        }
        var lbl = document.getElementById('fm-share-label');
        if (lbl) {
          lbl.textContent = 'Link copiado!';
          setTimeout(function () { if (document.getElementById('fm-share-label')) document.getElementById('fm-share-label').textContent = 'Compartilhar'; }, 1800);
        }
      };
      window.__setCatalogSearch = function (val) {
        searchQuery = val;
        currentPage = 1;
        render();
        var inp = document.getElementById('fm-catalog-search');
        if (inp) {
          inp.focus();
          try { inp.setSelectionRange(val.length, val.length); } catch (e) {}
        }
      };

      window.openProductDetail = function (id) {
        const p = SITE_DATA.products.find(x => x.id === id);
        if (!p) return;
        detailProductId = null;
        window.__openFaqIdx = null;
        window.location.hash = '#/produto/' + productSlug(p);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      };

      window.closeProductDetail = function () {
        detailProductId = null;
        render();
      };

      window.setDetailTab = function (tab) { detailTab = tab; render(); };
      window.stepDetailQty = function (delta) {
        const p = SITE_DATA.products.find(x => x.id === detailProductId);
        const minQty = Math.max(1, Number(p && p.qtdMinima) || 1);
        detailQty = Math.max(minQty, detailQty + delta);
        render();
      };
      window.setSubType = function (st) { activeSubType = st; currentPage = 1; render(); };
      window.setPage = function (pg) { currentPage = pg; window.scrollTo({ top: 0, behavior: 'smooth' }); render(); };

      window.sendWhatsQuote = function () {
        if (!quoteCart.length) return;
        const itemTpl = T_WA.quoteItemFormat || '- {qty}x [{sku}] {name}';
        const lines = quoteCart.map(i => fmtWa(itemTpl, { qty: i.qty, sku: i.sku || '', name: i.name, spec: i.spec || '', measures: i.measures || '' }));
        const parts = [
          (T_WA.quoteHeader || 'Olá! Gostaria de solicitar uma cotação com a Faberminas:').trim(),
          lines.join('\\n'),
          (T_WA.quoteFooter || 'Aguardo retorno.').trim()
        ].filter(Boolean);
        const msg = parts.join('\\n\\n');
        var a = document.createElement('a');
        a.href = 'https://wa.me/' + digits(SITE_DATA.whatsapp) + '?text=' + encodeURIComponent(msg);
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.click();
      };

      window.__setProductsMenu = function (open) {
        var el = document.getElementById('nav-products-group');
        if (el) {
          if (open) el.classList.add('is-open');
          else el.classList.remove('is-open');
        }
      };
      window.__toggleSubTypes = function () { subTypesOpen = !subTypesOpen; render(); };

      function renderHeader() {
        const total = quoteCart.reduce((a, b) => a + b.qty, 0);
        const availableDropSubs = SUBTYPE_FILTERS.filter(st => SITE_DATA.products.some(p => st.test(norm(p.name))));
        const catLinks = '<a href="javascript:void(0)" onclick="window.__setProductsMenu(false);goCatalog(\\'todos\\',\\'todos\\',\\'todos\\')" class="block px-4 py-2.5 text-sm font-bold text-[#004d61] hover:bg-[#eef5f7] border-b border-slate-100">' + esc(T_HDR.allProductsLabel || 'Todos os Produtos') + '</a>' +
          '<div class="grid grid-cols-2 divide-x divide-slate-100 max-h-[65vh] overflow-y-auto overscroll-contain sidebar-scroll">' +
            '<div class="py-1.5">' + SITE_DATA.categories.map(c => '<a href="javascript:void(0)" onclick="window.__setProductsMenu(false);goCatalog(\\'' + esc(c.id) + '\\',\\'todos\\',\\'todos\\')" class="block px-4 py-2 text-sm font-medium text-slate-700 hover:bg-[#eef5f7] hover:text-[#004d61] truncate">' + esc(c.label) + '</a>').join('') + '</div>' +
            (availableDropSubs.length ? '<div class="py-1.5 bg-[#F8FAFC]/75"><span class="block px-4 pt-1 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">Filtrar por tipo</span>' + availableDropSubs.map(st => '<a href="javascript:void(0)" onclick="window.__setProductsMenu(false);goCatalog(\\'todos\\',\\'todos\\',\\'todos\\');setSubType(\\'' + esc(st.id) + '\\')" class="block px-4 py-1.5 text-xs font-medium text-slate-600 hover:bg-[#eef5f7] hover:text-[#004d61] truncate">' + esc(st.label) + '</a>').join('') + '</div>' : '') +
          '</div>';

        return '<header class="sticky top-0 z-40 bg-[#004d61] text-white shadow-md">' +
          '<div class="w-full px-4 sm:px-6 lg:px-10 py-3 flex items-center justify-between gap-4">' +
            '<a href="javascript:void(0)" onclick="goHomeSection()" class="shrink-0"><img src="' + esc(SITE_DATA.logoDataUrl) + '" alt="Faberminas" onerror="this.style.display=\\'none\\';this.nextElementSibling.style.display=\\'inline\\'" class="h-9 sm:h-12 w-auto object-contain" /><span style="display:none" class="text-xl sm:text-2xl font-extrabold tracking-tight text-white">Faberminas</span></a>' +
            '<div class="hidden md:flex flex-1 max-w-[380px] lg:max-w-[440px] ml-auto"><form onsubmit="event.preventDefault();goCatalog(\\'todos\\',\\'todos\\',\\'todos\\')" class="flex w-full bg-white rounded-xl overflow-hidden shadow-sm"><input type="text" value="' + esc(searchQuery) + '" oninput="searchQuery=this.value" placeholder="' + esc(T_HDR.searchPlaceholder || 'Busque por material hospitalar...') + '" class="flex-1 px-4 py-2.5 text-sm text-slate-800 focus:outline-none" /><button type="submit" class="px-5 bg-[#eef5f7] text-[#004d61] font-bold text-sm">' + esc(T_HDR.searchButtonLabel || 'Buscar') + '</button></form></div>' +
            '<div class="flex items-center gap-2 shrink-0">' +
              '<button type="button" onclick="window.__toggleDrawer(true)" class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold cursor-pointer"><span>' + esc(T_HDR.quoteButtonLabel || 'Cesta de Cotação') + '</span><span class="px-2 py-0.5 text-xs font-bold rounded-full bg-white text-[#004d61]">' + total + '</span></button>' +
              '<button type="button" onclick="window.__toggleMobileMenu()" class="md:hidden px-3 py-2 rounded-lg bg-white/10 text-white text-xs font-bold">Menu</button>' +
            '</div>' +
          '</div>' +
          '<div class="hidden md:block bg-[#003a49] border-t border-white/10">' +
            '<nav class="w-full px-4 sm:px-6 lg:px-10 flex items-center justify-between gap-4 h-11 text-sm font-medium">' +
              '<a href="javascript:void(0)" onclick="goHomeSection()" class="text-white/90 hover:text-white whitespace-nowrap">' + esc(T_HDR.navHome || 'Início') + '</a>' +
              '<div id="nav-products-group" onmouseenter="window.__setProductsMenu(true)" onmouseleave="window.__setProductsMenu(false)" class="relative nav-dropdown-group"><button type="button" onclick="window.__setProductsMenu(false);goCatalog(\\'todos\\',\\'todos\\',\\'todos\\')" class="inline-flex items-center gap-1 text-white/90 hover:text-white cursor-pointer whitespace-nowrap"><span>' + esc(T_HDR.navProducts || 'Produtos') + '</span><span class="nav-chevron inline-block transition-transform duration-200">▾</span></button><div class="nav-dropdown-panel absolute left-0 top-full pt-1 w-[27rem] max-w-[90vw] z-50"><div class="bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">' + catLinks + '</div></div></div>' +
              '<a href="javascript:void(0)" onclick="goHomeSection(\\'populares\\')" class="text-white/90 hover:text-white whitespace-nowrap">' + esc(T_HDR.navPopular || 'Mais Populares') + '</a>' +
              '<a href="javascript:void(0)" onclick="goHomeSection(\\'sobre\\')" class="text-white/90 hover:text-white whitespace-nowrap">' + esc(T_HDR.navAbout || 'Sobre Nós') + '</a>' +
              '<a href="javascript:void(0)" onclick="goHomeSection(\\'localizacao\\')" class="text-white/90 hover:text-white whitespace-nowrap">' + esc(T_HDR.navLocation || 'Localização') + '</a>' +
              '<a href="javascript:void(0)" onclick="goHomeSection(\\'contato\\')" class="text-white/90 hover:text-white whitespace-nowrap">' + esc(T_HDR.navContact || 'Contato') + '</a>' +
              '<a href="javascript:void(0)" onclick="goHomeSection(\\'duvidas\\')" class="text-white/90 hover:text-white whitespace-nowrap">Dúvidas</a>' +
            '</nav>' +
          '</div>' +
          (mobileMenuOpen ? '<div class="md:hidden bg-[#003a49] px-4 py-3 space-y-1 border-t border-white/10">' +
            '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goHomeSection()" class="block px-3 py-2 text-white">' + esc(T_HDR.navHome || 'Início') + '</a>' +
            '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goCatalog(\\'todos\\',\\'todos\\',\\'todos\\')" class="block px-3 py-2 text-white font-bold">' + esc(T_HDR.allProductsLabel || 'Todos os Produtos') + '</a>' +
            SITE_DATA.categories.map(c => '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goCatalog(\\'' + esc(c.id) + '\\',\\'todos\\',\\'todos\\')" class="block pl-6 py-1.5 text-sm text-white/85">' + esc(c.label) + '</a>').join('') +
            '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goHomeSection(\\'populares\\')" class="block px-3 py-2 text-white">' + esc(T_HDR.navPopular || 'Mais Populares') + '</a>' +
            '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goHomeSection(\\'sobre\\')" class="block px-3 py-2 text-white">' + esc(T_HDR.navAbout || 'Sobre Nós') + '</a>' +
            '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goHomeSection(\\'localizacao\\')" class="block px-3 py-2 text-white">' + esc(T_HDR.navLocation || 'Localização') + '</a>' +
            '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goHomeSection(\\'contato\\')" class="block px-3 py-2 text-white">' + esc(T_HDR.navContact || 'Contato') + '</a>' +
            '<a href="javascript:void(0)" onclick="window.__toggleMobileMenu();goHomeSection(\\'duvidas\\')" class="block px-3 py-2 text-white">Dúvidas</a>' +
          '</div>' : '') +
        '</header>';
      }

      function renderCarousel() {
        const slides = (SITE_DATA.banners && SITE_DATA.banners.carousel ? SITE_DATA.banners.carousel : []).filter(s => s.enabled);
        if (!slides.length) return '';
        const s = slides[slideIdx % slides.length];
        const showBtn = s.showButton !== false && s.ctaLabel;
        const makeWhole = !showBtn && s.ctaLink;
        const hasOverlay = Boolean(s.title || s.subtitle || showBtn);
        const hasImage = Boolean(s.image || s.mobileImage);
        const isPureImage = hasImage && !hasOverlay;
        const desktopSrc = s.image || s.mobileImage || '';
        const mobileSrc = s.mobileImage || s.image || '';
        const hasSepMobile = Boolean(s.mobileImage && s.image && s.mobileImage !== s.image);
        const ratioCls = hasImage
          ? (hasSepMobile ? 'aspect-square md:aspect-[1920/600]' : 'aspect-[1920/600]')
          : 'min-h-[300px] md:min-h-0 md:aspect-[1920/600]';
        const navBtns = slides.length > 1 ? '<button type="button" onclick="event.stopPropagation();window.__prevSlide()" class="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 text-[#004d61] font-bold shadow">&lsaquo;</button><button type="button" onclick="event.stopPropagation();window.__nextSlide()" class="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/90 text-[#004d61] font-bold shadow">&rsaquo;</button>' : '';

        const imgHtml = isPureImage
          ? (hasSepMobile
              ? '<img src="' + esc(desktopSrc) + '" alt="' + esc(s.title || 'Banner Faberminas') + '" onerror="this.style.display=\\'none\\'" class="hidden md:block w-full h-auto" />' +
                '<img src="' + esc(mobileSrc) + '" alt="' + esc(s.title || 'Banner Faberminas') + '" onerror="this.style.display=\\'none\\'" class="md:hidden block w-full h-auto" />'
              : '<img src="' + esc(desktopSrc) + '" alt="' + esc(s.title || 'Banner Faberminas') + '" onerror="this.style.display=\\'none\\'" class="block w-full h-auto" />')
          : hasImage
          ? (hasSepMobile
              ? '<img src="' + esc(desktopSrc) + '" alt="' + esc(s.title || 'Banner Faberminas') + '" onerror="this.style.display=\\'none\\'" class="hidden md:block absolute inset-0 w-full h-full object-contain object-center" />' +
                '<img src="' + esc(mobileSrc) + '" alt="' + esc(s.title || 'Banner Faberminas') + '" onerror="this.style.display=\\'none\\'" class="md:hidden block absolute inset-0 w-full h-full object-contain object-center" />'
              : '<img src="' + esc(desktopSrc) + '" alt="' + esc(s.title || 'Banner Faberminas') + '" onerror="this.style.display=\\'none\\'" class="absolute inset-0 w-full h-full object-contain object-center" />')
          : '';
        const overlayHtml = hasOverlay
          ? (hasImage ? '<div class="absolute inset-0 bg-gradient-to-r from-[#002b36]/85 via-[#004d61]/60 to-transparent pointer-events-none"></div>' : '') +
            '<div class="relative max-w-4xl mx-auto px-12 py-8 sm:py-10 text-center">' +
              (s.title ? '<h1 class="text-2xl sm:text-4xl lg:text-5xl font-extrabold mb-3">' + esc(s.title) + '</h1>' : '') +
              (s.subtitle ? '<p class="text-sm sm:text-lg text-white/90 mb-5">' + esc(s.subtitle) + '</p>' : '') +
              (showBtn ? '<button type="button" onclick="handleTargetLink(\\'' + esc(s.ctaLink || '#/produtos') + '\\')" class="px-7 py-3 rounded-xl bg-white text-[#004d61] font-bold text-sm sm:text-base shadow-xl cursor-pointer">' + esc(s.ctaLabel) + '</button>' : '') +
            '</div>'
          : '';
        const frameClass = isPureImage
          ? 'relative block w-full overflow-hidden'
          : 'relative w-full ' + ratioCls + ' flex items-center overflow-hidden ' + (hasImage ? 'bg-[#003a49]' : 'bg-brand-depth');
        if (makeWhole) {
          return '<section class="relative w-full max-w-[1920px] mx-auto bg-[#003a49] text-white overflow-hidden"><a href="' + esc(s.ctaLink) + '" onclick="event.preventDefault();handleTargetLink(\\'' + esc(s.ctaLink) + '\\')" class="' + frameClass + ' cursor-pointer">' + imgHtml + overlayHtml + '</a>' + navBtns + '</section>';
        }
        return '<section class="relative w-full max-w-[1920px] mx-auto bg-[#003a49] text-white overflow-hidden"><div class="' + frameClass + '">' + imgHtml + overlayHtml + '</div>' + navBtns + '</section>';
      }


      function renderRoomModal() {
        if (!modalRoomId) return '';
        const room = SITE_DATA.rooms.find(r => r.id === modalRoomId);
        if (!room) return '';
        const items = SITE_DATA.products.filter(p => Array.isArray(p.rooms) && p.rooms.includes(modalRoomId));
        return '<div onclick="window.__openRoomModal(null)" style="position:fixed;inset:0;z-index:9990;backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;overscroll-behavior:none;touch-action:none" class="bg-slate-900/60 p-4">' +
          '<div onclick="event.stopPropagation()" class="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col overscroll-none">' +
            '<div style="overscroll-behavior:none;touch-action:none" class="px-6 py-5 bg-[#004d61] text-white flex justify-between items-start gap-4 shrink-0">' +
              '<div><h3 class="text-2xl font-extrabold">' + esc(room.label) + '</h3><p class="text-sm text-white/85 mt-1">' + esc(room.desc) + '</p></div>' +
              '<button type="button" onclick="window.__openRoomModal(null)" class="px-3 py-1 rounded bg-white/15 font-bold cursor-pointer">Fechar</button>' +
            '</div>' +
            '<div style="overscroll-behavior:contain;touch-action:pan-y" class="flex-1 min-h-0 p-6 overflow-y-auto bg-[#F8FAFC] ' + (items.length ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' : 'text-center') + '">' +
              (items.length ? items.map(p => '<div onclick="openProductDetail(' + p.id + ')" class="bg-white rounded-xl border border-slate-200 p-4 flex flex-col justify-between gap-3 cursor-pointer hover:border-[#004d61]/50 transition"><div>' + (p.sku ? '<span class="text-[11px] font-mono text-slate-400">' + esc(p.sku) + '</span>' : '') + '<h4 class="font-bold text-slate-900 text-sm">' + esc(p.name) + '</h4>' + (p.measures ? '<p class="text-xs text-[#004d61] font-medium mt-1">' + esc(p.measures) + '</p>' : '') + '</div><button type="button" onclick="event.stopPropagation();addToQuote(' + p.id + ')" class="w-full py-2 rounded-lg bg-[#004d61] text-white text-xs font-bold cursor-pointer">Adicionar à cotação</button></div>').join('') : '<p class="text-sm text-slate-600 py-6">Em breve novidades cadastradas para este ambiente — consulte nossa equipe pelo WhatsApp.</p>') +
            '</div>' +
            (items.length ? '<div style="overscroll-behavior:none;touch-action:none" class="px-6 py-4 bg-white border-t flex justify-end shrink-0"><button type="button" onclick="bulkAddRoom(\\'' + esc(room.id) + '\\')" class="px-6 py-3 rounded-xl bg-[#004d61] text-white font-bold text-sm cursor-pointer">Adicionar kit completo do ambiente (' + items.length + ')</button></div>' : '') +
          '</div>' +
        '</div>';
      }

      function renderProductDetailModal() {
        if (!detailProductId) return '';
        const p = SITE_DATA.products.find(x => x.id === detailProductId);
        if (!p) return '';
        const cat = SITE_DATA.categories.find(c => c.id === p.category);
        const minQty = Math.max(1, Number(p.qtdMinima) || 1);
        const showSobre = detailTab === 'todos' || detailTab === 'sobre';
        const showFicha = detailTab === 'todos' || detailTab === 'ficha';

        return '<div onclick="closeProductDetail()" style="position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);overscroll-behavior:none;touch-action:none" class="bg-slate-900/60 p-4">' +
          '<div onclick="event.stopPropagation()" class="bg-white w-full max-w-3xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl border border-slate-200 flex flex-col overscroll-none">' +
            '<div class="shrink-0 bg-[#004d61] text-white px-5 py-3.5 flex items-center justify-between gap-4 overscroll-none touch-none">' +
              '<div class="min-w-0 flex items-center gap-2">' +
                (cat ? '<span class="text-xs font-bold uppercase tracking-wider text-white/90 truncate">' + esc(cat.label) + '</span>' : '') +
                (p.sku ? '<span class="font-mono text-xs bg-white/15 px-2 py-0.5 rounded shrink-0">SKU: ' + esc(p.sku) + '</span>' : '') +
              '</div>' +
              '<button type="button" onclick="closeProductDetail()" class="px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-bold cursor-pointer shrink-0">Fechar</button>' +
            '</div>' +
            '<div class="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-4 sm:p-5 space-y-3.5">' +
              '<div class="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">' +
                (p.image
                  ? '<button type="button" onclick="window.__openProductZoom(' + p.id + ')" aria-label="Ampliar foto" class="sm:col-span-4 relative h-36 sm:h-40 bg-white rounded-xl border border-slate-200 hover:border-[#004d61]/50 flex items-center justify-center p-2 cursor-zoom-in overflow-hidden"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" onerror="this.style.display=\\'none\\'" class="max-h-full max-w-full object-contain" /><span aria-hidden="true" class="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-[#004d61]/90 text-white shadow flex items-center justify-center">' + ZOOM_ICON_SVG + '</span></button>'
                  : '<div class="sm:col-span-4 h-36 sm:h-40 bg-[#F8FAFC] rounded-xl border border-slate-200 flex items-center justify-center p-4"><span class="text-xs font-bold text-[#004d61]/40">FABERMINAS</span></div>') +
                '<div class="sm:col-span-8 space-y-2.5">' +
                  '<h3 class="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">' + esc(p.name) + '</h3>' +
                  '<div class="flex flex-wrap gap-2 text-xs">' +
                    '<div class="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200"><span class="font-semibold text-slate-500 mr-1.5">SKU:</span><span class="font-mono font-bold text-[#004d61]">' + esc(p.sku || 'Sob consulta') + '</span></div>' +
                    '<div class="px-2.5 py-1.5 rounded-lg bg-[#F8FAFC] border border-slate-200"><span class="font-semibold text-slate-500 mr-1.5">Medidas:</span><span class="font-semibold text-slate-800">' + esc(p.measures || 'Padrão comercial') + '</span></div>' +
                  '</div>' +
                  '<div class="px-3 py-1.5 rounded-lg bg-[#eef5f7] border border-[#004d61]/20 text-xs font-semibold text-[#004d61]">Quantidade mínima: ' + minQty + (minQty === 1 ? ' unidade' : ' unidades') + '</div>' +
                '</div>' +
              '</div>' +
              '<div class="flex flex-wrap gap-2 border-b border-slate-200 pb-2">' +
                '<button type="button" onclick="setDetailTab(\\'todos\\')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ' + (detailTab === 'todos' ? 'bg-[#004d61] text-white' : 'bg-slate-100 text-slate-700') + '">Ficha Completa</button>' +
                '<button type="button" onclick="setDetailTab(\\'sobre\\')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ' + (detailTab === 'sobre' ? 'bg-[#004d61] text-white' : 'bg-slate-100 text-slate-700') + '">Sobre & Descrição</button>' +
                '<button type="button" onclick="setDetailTab(\\'ficha\\')" class="px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ' + (detailTab === 'ficha' ? 'bg-[#004d61] text-white' : 'bg-slate-100 text-slate-700') + '">Medidas & Especificações</button>' +
              '</div>' +
              (showSobre ? '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
                '<div class="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200"><h4 class="text-[11px] font-bold uppercase text-[#004d61] mb-1">Sobre o produto</h4><p class="text-xs sm:text-[13px] text-slate-700 leading-relaxed">' + esc(p.about || p.name) + '</p></div>' +
                '<div class="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200"><h4 class="text-[11px] font-bold uppercase text-[#004d61] mb-1">Descrição</h4><p class="text-xs sm:text-[13px] text-slate-700 leading-relaxed">' + esc((p.description && p.description !== p.about) ? p.description : ('Aplicação e especificações: ' + (p.spec || p.name) + (p.measures ? ' · Medidas: ' + p.measures : ''))) + '</p></div>' +
              '</div>' : '') +
              (detailTab === 'ficha' ? '<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">' +
                '<div class="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200"><span class="text-[11px] font-bold uppercase text-[#004d61] block mb-1">Código (SKU)</span><p class="font-mono text-sm font-bold text-slate-900">' + esc(p.sku || 'Sob consulta') + '</p></div>' +
                '<div class="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200"><span class="text-[11px] font-bold uppercase text-[#004d61] block mb-1">Medidas</span><p class="text-sm font-semibold text-slate-800">' + esc(p.measures || 'Padrão comercial') + '</p></div>' +
              '</div>' : '') +
              (showFicha ? '<div class="p-3 rounded-xl bg-[#F8FAFC] border border-slate-200"><span class="text-[11px] font-bold uppercase text-[#004d61] block mb-1">Especificações</span><p class="text-xs sm:text-[13px] text-slate-700 leading-relaxed">' + esc(p.spec || 'Uso profissional e residencial') + '</p></div>' : '') +
            '</div>' +
            '<div class="shrink-0 bg-white border-t border-slate-200 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">' +
              '<div class="flex items-center gap-2">' +
                '<button type="button" onclick="stepDetailQty(-1)" ' + (detailQty <= minQty ? 'disabled' : '') + ' class="w-10 h-10 rounded-lg border border-slate-300 bg-white font-bold text-slate-700 disabled:opacity-40 cursor-pointer">-</button>' +
                '<span class="w-12 text-center font-bold text-slate-900">' + detailQty + '</span>' +
                '<button type="button" onclick="stepDetailQty(1)" class="w-10 h-10 rounded-lg border border-slate-300 bg-white font-bold text-slate-700 cursor-pointer">+</button>' +
              '</div>' +
              '<button type="button" onclick="addToQuote(' + p.id + ', ' + detailQty + ');closeProductDetail()" class="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white font-bold text-sm cursor-pointer">Cotar item</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      }

      function renderCatalog() {
        const q = searchQuery.trim().toLowerCase();
        const baseFiltered = SITE_DATA.products.filter(p => {
          const okC = activeCat === 'todos' || p.category === activeCat;
          const okR = activeRoom === 'todos' || (Array.isArray(p.rooms) && p.rooms.includes(activeRoom));
          const okS = activeSeg === 'todos' || (Array.isArray(p.segments) && p.segments.includes(activeSeg));
          const okQ = !q || p.name.toLowerCase().includes(q) || (p.sku || '').toLowerCase().includes(q) || (p.spec || '').toLowerCase().includes(q);
          return okC && okR && okS && okQ;
        });

        const availableSubTypes = SUBTYPE_FILTERS.filter(st => baseFiltered.some(p => st.test(norm(p.name))));
        const activeSubObj = SUBTYPE_FILTERS.find(st => st.id === activeSubType);
        const filtered = activeSubObj ? baseFiltered.filter(p => activeSubObj.test(norm(p.name))) : baseFiltered;

        const sidebar = '<aside class="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 space-y-5 h-fit">' +
          '<div><h3 class="font-bold text-sm text-slate-900 mb-2">Categorias</h3><div class="max-h-56 overflow-y-auto overscroll-contain pr-1 sidebar-scroll space-y-1">' +
            '<button type="button" onclick="goCatalog(\\'todos\\',\\'' + esc(activeRoom) + '\\',\\'' + esc(activeSeg) + '\\')" class="w-full text-left px-3 py-1.5 rounded-lg text-sm cursor-pointer ' + (activeCat === 'todos' ? 'bg-[#004d61] text-white font-semibold' : 'text-slate-700') + '">Todos</button>' +
            SITE_DATA.categories.map(c => '<button type="button" onclick="goCatalog(\\'' + esc(c.id) + '\\',\\'' + esc(activeRoom) + '\\',\\'' + esc(activeSeg) + '\\')" class="w-full text-left px-3 py-1.5 rounded-lg text-sm cursor-pointer ' + (activeCat === c.id ? 'bg-[#004d61] text-white font-semibold' : 'text-slate-700') + '">' + esc(c.label) + '</button>').join('') +
          '</div></div>' +
          (availableSubTypes.length > 0 ? '<div class="border-t border-slate-100 pt-4"><button type="button" onclick="window.__toggleSubTypes()" class="w-full flex items-center justify-between font-bold text-sm text-slate-900 cursor-pointer"><span>Tipos de Produto</span><span>' + (subTypesOpen ? '▾' : '▸') + '</span></button>' +
            (subTypesOpen ? '<div class="mt-2 max-h-56 overflow-y-auto overscroll-contain pr-1 sidebar-scroll space-y-1"><button type="button" onclick="setSubType(\\'todos\\')" class="w-full text-left px-3 py-1.5 rounded-lg text-sm cursor-pointer ' + (activeSubType === 'todos' ? 'bg-[#004d61] text-white font-semibold' : 'text-slate-700') + '">Todos</button>' +
              availableSubTypes.map(st => '<button type="button" onclick="setSubType(\\'' + esc(st.id) + '\\')" class="w-full text-left px-3 py-1.5 rounded-lg text-sm cursor-pointer ' + (activeSubType === st.id ? 'bg-[#004d61] text-white font-semibold' : 'text-slate-700') + '">' + esc(st.label) + '</button>').join('') +
            '</div>' : '') +
          '</div>' : '') +
        '</aside>';

        const perPage = 12;
        const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
        if (currentPage > totalPages) currentPage = 1;
        const pageItems = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

        let paginationHtml = '';
        if (totalPages > 1) {
          paginationHtml = '<div class="flex items-center justify-center gap-2 pt-4 flex-wrap">' +
            '<button type="button" onclick="setPage(' + Math.max(1, currentPage - 1) + ')" ' + (currentPage === 1 ? 'disabled' : '') + ' class="px-3 py-1.5 rounded-lg border bg-white text-xs font-bold disabled:opacity-40 cursor-pointer">&lsaquo; Anterior</button>' +
            '<span class="text-xs font-semibold text-slate-600 px-2">Página ' + currentPage + ' de ' + totalPages + '</span>' +
            '<button type="button" onclick="setPage(' + Math.min(totalPages, currentPage + 1) + ')" ' + (currentPage === totalPages ? 'disabled' : '') + ' class="px-3 py-1.5 rounded-lg border bg-white text-xs font-bold disabled:opacity-40 cursor-pointer">Próxima &rsaquo;</button>' +
          '</div>';
        }

        const grid = '<div class="lg:col-span-9 space-y-5">' +
          '<div class="bg-white rounded-2xl border border-slate-200 px-4 py-2.5 flex items-center gap-2">' +
            '<input id="fm-catalog-search" type="text" value="' + esc(searchQuery) + '" oninput="window.__setCatalogSearch(this.value)" placeholder="Pesquisar produto por nome, medida, categoria ou código SKU..." class="flex-1 text-sm text-slate-800 focus:outline-none bg-transparent" />' +
            (searchQuery ? '<button type="button" onclick="window.__setCatalogSearch(\\'\\')" class="text-xs font-bold text-slate-500 hover:text-slate-800 px-2 py-1 cursor-pointer">×</button>' : '') +
          '</div>' +
          '<div class="bg-white rounded-2xl border border-slate-200 px-5 py-3 flex justify-between items-center text-sm"><span>Exibindo <strong>' + filtered.length + '</strong> produtos</span></div>' +
          '<div class="grid grid-cols-2 lg:grid-cols-4 gap-4">' +
            pageItems.map(p =>
              '<article onclick="openProductDetail(' + p.id + ')" class="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between cursor-pointer hover:border-[#004d61]/50 hover:shadow-md transition">' +
                '<div>' +
                  '<div class="h-36 bg-white border-b flex items-center justify-center p-2">' + (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" onerror="this.style.display=\\'none\\';this.nextElementSibling.style.display=\\'inline\\'" class="w-full h-full object-contain" /><span style="display:none" class="text-xs font-bold text-[#004d61]/50">FABERMINAS</span>' : '<span class="text-xs font-bold text-[#004d61]/50">FABERMINAS</span>') + '</div>' +
                  '<div class="p-4">' +
                    (p.sku ? '<span class="block text-[11px] font-mono text-slate-400">' + esc(p.sku) + '</span>' : '') +
                    '<h3 class="font-bold text-slate-900 text-sm mt-1 line-clamp-2">' + esc(p.name) + '</h3>' +
                    '<p class="text-xs text-slate-600 mt-1 line-clamp-2">' + esc(p.measures || p.spec) + '</p>' +
                  '</div>' +
                '</div>' +
                '<div class="p-4 pt-0"><button type="button" onclick="event.stopPropagation();addToQuote(' + p.id + ')" class="w-full min-h-[44px] py-2 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white font-bold text-xs cursor-pointer">' + esc(T_CAT.cardCtaLabel || 'Cotar item') + '</button></div>' +
              '</article>'
            ).join('') +
          '</div>' +
          paginationHtml +
        '</div>';

        return '<section class="bg-[#F8FAFC] py-10 min-h-[75vh]"><div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-7">' + sidebar + grid + '</div></section>';
      }

      function renderPopularCarousel() {
        const popularSkus = ${JSON.stringify(POPULAR_PRODUCT_SKUS)};
        const bySku = {};
        SITE_DATA.products.forEach(p => { if (p.sku) bySku[String(p.sku).trim().toUpperCase()] = p; });
        const picked = [];
        const seen = {};
        popularSkus.forEach(sku => {
          const item = bySku[sku.toUpperCase()];
          if (item && !seen[item.id]) { picked.push(item); seen[item.id] = true; }
        });
        if (picked.length < Math.min(8, SITE_DATA.products.length)) {
          SITE_DATA.products.forEach(p => {
            if (picked.length < 12 && !seen[p.id]) { picked.push(p); seen[p.id] = true; }
          });
        }
        if (!picked.length) return '';
        const cards = picked.map(p => {
          return '<article onclick="openProductDetail(' + p.id + ')" class="snap-start shrink-0 w-[74vw] max-w-[290px] sm:max-w-none sm:w-[calc((100%-1.25rem)/2)] md:w-[calc((100%-2.5rem)/3)] lg:w-[calc((100%-3.75rem)/4)] bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between cursor-pointer hover:border-[#004d61]/50 hover:shadow-md transition">' +
            '<div>' +
              '<div class="h-40 sm:h-44 bg-white border-b flex items-center justify-center p-3">' + (p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" onerror="this.style.display=\\'none\\';this.nextElementSibling.style.display=\\'inline\\'" class="w-full h-full object-contain rounded-lg" /><span style="display:none" class="text-xs font-bold text-[#004d61]/50">FABERMINAS</span>' : '<span class="text-xs font-bold text-[#004d61]/50">FABERMINAS</span>') + '</div>' +
              '<div class="p-4 space-y-1.5">' +
                (p.sku ? '<span class="block font-mono text-[11px] tabular-nums text-slate-400 truncate">' + esc(p.sku) + '</span>' : '') +
                '<h3 class="font-bold text-slate-900 text-sm line-clamp-2 min-h-[2.6em]">' + esc(p.name) + '</h3>' +
                '<p class="text-xs text-slate-600 line-clamp-2 min-h-[2.5em]">' + esc((p.measures && p.measures !== 'Padrão comercial' ? p.measures + ' · ' : '') + (p.spec || '')) + '</p>' +
              '</div>' +
            '</div>' +
            '<div class="px-4 pb-4 pt-1"><button type="button" onclick="event.stopPropagation();addToQuote(' + p.id + ')" class="w-full min-h-[44px] py-2.5 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white font-bold text-xs cursor-pointer">' + esc(T_CAT.cardCtaLabel || 'Cotar item') + '</button></div>' +
          '</article>';
        }).join('');
        return '<section id="populares" class="relative overflow-hidden bg-surface-depth py-14 sm:py-20 border-b border-slate-200">' +
          '<div class="hairline-cyan-soft absolute inset-x-0 top-0 h-px pointer-events-none"></div>' +
          '<div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">' +
            '<div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">' +
              '<div><h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">' + esc(T_HOME.popularTitle || 'Produtos mais populares') + '</h2><p class="text-sm text-slate-600 mt-2">' + esc(T_HOME.popularSubtitle || 'Os itens hospitalares mais procurados por clínicas, consultórios e cuidados domiciliares.') + '</p></div>' +
              '<div class="flex items-center gap-3">' +
                '<button type="button" onclick="goCatalog(\\'todos\\',\\'todos\\',\\'todos\\')" class="text-sm font-semibold text-[#004d61] hover:underline cursor-pointer whitespace-nowrap">' + esc(T_HOME.popularViewAllLabel || 'Ver catálogo completo') + ' &rarr;</button>' +
                '<button type="button" onclick="window.__scrollPopular(-1)" aria-label="Produtos anteriores" class="w-10 h-10 rounded-full border border-slate-300 bg-white text-[#004d61] font-bold cursor-pointer">&lsaquo;</button>' +
                '<button type="button" onclick="window.__scrollPopular(1)" aria-label="Próximos produtos" class="w-10 h-10 rounded-full border border-slate-300 bg-white text-[#004d61] font-bold cursor-pointer">&rsaquo;</button>' +
              '</div>' +
            '</div>' +
            '<div id="popular-track" class="flex gap-4 sm:gap-5 overflow-x-auto scroll-smooth snap-x snap-mandatory no-scrollbar pb-3">' + cards + '</div>' +
          '</div>' +
        '</section>';
      }

      function renderHome() {
        const promoList = (SITE_DATA.banners && Array.isArray(SITE_DATA.banners.promotional)
          ? SITE_DATA.banners.promotional
          : [SITE_DATA.banners && SITE_DATA.banners.secondary1, SITE_DATA.banners && SITE_DATA.banners.secondary2].filter(Boolean)
        ).filter(b => b && b.enabled && b.image);

        const aboutSectionHtml =
          '<section id="sobre" class="relative overflow-hidden bg-brand-depth py-14 sm:py-20 text-white border-b border-white/10"><div class="hairline-cyan-top absolute inset-x-0 top-0 h-px pointer-events-none"></div><div class="relative max-w-7xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">' +
            '<div class="lg:col-span-7 space-y-4">' +
              '<h2 class="text-3xl sm:text-4xl font-extrabold">' + esc(SITE_DATA.aboutUsTitle || 'Sobre a Faberminas') + '</h2>' +
              '<p class="text-sm sm:text-base lg:text-lg text-white/90 leading-relaxed whitespace-pre-line">' + esc(SITE_DATA.aboutUsText || '') + '</p>' +
            '</div>' +
            '<div class="lg:col-span-5">' +
              (SITE_DATA.aboutUsImage
                ? '<button type="button" onclick="window.__openAboutZoom()" aria-label="Ampliar foto institucional" class="relative w-full rounded-2xl overflow-hidden border-2 border-white/25 hover:border-white/50 shadow-2xl bg-[#003a49] aspect-[4/3] flex items-center justify-center p-2 cursor-zoom-in"><img src="' + esc(SITE_DATA.aboutUsImage) + '" alt="' + esc(SITE_DATA.aboutUsTitle || 'Faberminas') + '" onerror="this.style.display=\\'none\\'" class="w-full h-full object-contain rounded-xl" /><span aria-hidden="true" class="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#004d61]/90 text-white border border-white/30 shadow-lg flex items-center justify-center">' + ZOOM_ICON_SVG + '</span></button>'
                : '<div class="rounded-2xl border-2 border-dashed border-white/30 bg-[#003a49]/70 aspect-[4/3] flex flex-col items-center justify-center p-6 text-center"><p class="text-sm sm:text-base font-bold text-white">Espaço para foto institucional</p><p class="text-xs text-white/75 mt-1">Adicione uma foto pelo painel administrativo.</p></div>') +
            '</div>' +
          '</div></section>';

        const faqSectionHtml = T_FAQS.length
          ? '<section id="duvidas" class="relative overflow-hidden bg-white py-14 sm:py-20 border-b border-slate-200"><div class="hairline-cyan-soft absolute inset-x-0 top-0 h-px pointer-events-none"></div><div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">' +
              '<div class="text-center max-w-2xl mx-auto mb-8"><h2 class="text-3xl sm:text-4xl font-extrabold text-slate-900">' + esc(T_HOME.faqTitle || 'Dúvidas Rápidas') + '</h2>' + (T_HOME.faqSubtitle ? '<p class="text-sm sm:text-base text-slate-600 mt-2">' + esc(T_HOME.faqSubtitle) + '</p>' : '') + '</div>' +
              '<div class="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden bg-[#f8fafc]">' +
                T_FAQS.map((f, idx) => {
                  const isOpen = window.__openFaqIdx === idx;
                  return '<div class="bg-[#f8fafc]"><button type="button" onclick="window.__toggleFaq(' + idx + ')" class="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"><span class="font-semibold text-sm sm:text-base text-slate-900">' + esc(f.question || '') + '</span><span class="text-[#004d61] font-bold">' + (isOpen ? '&#9650;' : '&#9660;') + '</span></button>' + (isOpen ? '<div class="px-5 pb-4 pt-2 text-sm text-slate-600 bg-white border-t border-slate-100">' + esc(f.answer || '') + '</div>' : '') + '</div>';
                }).join('') +
              '</div>' +
            '</div></section>'
          : '';

        return renderCarousel() +
          (promoList.length > 0 ? '<section class="py-10 bg-[#F8FAFC] border-b border-slate-200"><div class="max-w-7xl mx-auto px-4 grid grid-cols-1 ' + (promoList.length > 1 ? 'md:grid-cols-2' : '') + ' gap-6">' +
            promoList.map(slot => {
              const hasLink = Boolean(slot.linkUrl && slot.linkUrl.trim());
              const showBtn = Boolean(slot.showButton && hasLink);
              if (hasLink && !showBtn) {
                return '<div class="promo-card rounded-2xl overflow-hidden border shadow-sm bg-white"><a href="' + esc(slot.linkUrl) + '" onclick="event.preventDefault();handleTargetLink(\\'' + esc(slot.linkUrl) + '\\')" class="block w-full cursor-pointer"><img src="' + esc(slot.image) + '" alt="' + esc(slot.title || 'Campanha Faberminas') + '" onerror="this.closest(\\'.promo-card\\').style.display=\\'none\\'" class="block w-full h-auto" /></a></div>';
              }
              return '<div class="promo-card relative rounded-2xl overflow-hidden border shadow-sm bg-white"><img src="' + esc(slot.image) + '" alt="' + esc(slot.title || 'Campanha Faberminas') + '" onerror="this.closest(\\'.promo-card\\').style.display=\\'none\\'" class="block w-full h-auto" />' +
                (showBtn ? '<div class="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-[#002b36]/80 to-transparent flex justify-end"><button type="button" onclick="handleTargetLink(\\'' + esc(slot.linkUrl) + '\\')" class="px-4 py-2 rounded-xl bg-white text-[#004d61] font-bold text-xs shadow cursor-pointer">' + esc(slot.ctaLabel || T_HOME.secondaryBannerLabel || 'Ver ofertas') + ' &rarr;</button></div>' : '') +
              '</div>';
            }).join('') +
          '</div></section>' : '') +
          renderPopularCarousel() +
          aboutSectionHtml +
          '<section id="localizacao" class="bg-[#F8FAFC] py-16"><div class="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center"><div><h2 class="text-3xl font-bold text-slate-900 mb-3">' + esc(T_HOME.locationTitle || 'Localização') + '</h2><p class="text-slate-700 whitespace-pre-line mb-3">' + esc(SITE_DATA.address) + '</p><p class="text-sm text-slate-600">' + esc(SITE_DATA.hours) + '</p></div><div class="h-80 rounded-2xl overflow-hidden border border-slate-200"><iframe title="Mapa Faberminas" src="' + esc(SITE_DATA.mapsEmbed) + '" class="w-full h-full border-0" loading="lazy"></iframe></div></div></section>' +
          '<section id="contato" class="relative overflow-hidden bg-brand-depth text-white py-16"><div class="hairline-cyan-top absolute inset-x-0 top-0 h-px pointer-events-none"></div><div class="relative max-w-4xl mx-auto px-4 text-center space-y-4"><h2 class="text-3xl font-bold">' + esc(T_HOME.contactTitle || 'Entre em contato conosco') + '</h2><p class="text-white/85">WhatsApp: ' + esc(SITE_DATA.whatsapp) + ' · Telefone: ' + esc(SITE_DATA.phone) + ' · E-mail: ' + esc(SITE_DATA.email) + '</p><a href="https://wa.me/' + digits(SITE_DATA.whatsapp) + '?text=' + encodeURIComponent(T_WA.floatingContact || 'Olá! Vim pelo site da FaberMinas.') + '" target="_blank" rel="noopener noreferrer" class="inline-block px-7 py-3.5 rounded-xl bg-white text-[#004d61] font-bold">Falar no WhatsApp</a></div></section>' +
          faqSectionHtml;
      }

      function renderDrawer() {
        if (!drawerOpen) return '';
        return '<div onclick="window.__toggleDrawer(false)" style="backdrop-filter:blur(8px);z-index:9995;overscroll-behavior:none;touch-action:none" class="fixed inset-0 bg-slate-900/50"></div>' +
          '<aside style="z-index:9996;overscroll-behavior:none" class="fixed top-0 right-0 h-full w-full sm:max-w-md bg-white shadow-2xl flex flex-col">' +
            '<div style="overscroll-behavior:none;touch-action:none" class="px-6 py-4 bg-[#004d61] text-white flex justify-between items-center shrink-0"><h2 class="font-bold text-lg">' + esc(T_DRW.title || 'Cesta de Cotação') + '</h2><button type="button" onclick="window.__toggleDrawer(false)" class="px-3 py-1 rounded bg-white/15 cursor-pointer">Fechar</button></div>' +
            '<div style="overscroll-behavior:none;touch-action:none" class="px-5 py-3 bg-[#eef5f7] text-xs font-semibold text-[#004d61] shrink-0">' + esc(T_DRW.trustBanner || 'Atendemos CPF e CNPJ.') + '</div>' +
            '<div style="overscroll-behavior:contain;touch-action:pan-y" class="flex-1 min-h-0 overflow-y-auto p-5 space-y-3">' +
              (quoteCart.length === 0 ? '<p class="text-center text-slate-500 py-10">' + esc(T_DRW.emptyTitle || 'Sua cesta está vazia.') + '</p>' : quoteCart.map(i => {
                const minQ = Math.max(1, Number(i.qtdMinima) || 1);
                return '<div class="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3"><div class="min-w-0 flex-1"><p class="font-semibold text-sm text-slate-900">' + esc(i.name) + '</p><p class="text-xs text-slate-500 truncate">' + esc(i.spec) + '</p>' + (minQ > 1 ? '<span class="text-[11px] font-semibold text-[#004d61]">Qtd. mínima: ' + minQ + ' un.</span>' : '') + '</div><div class="flex items-center gap-1.5"><button type="button" onclick="changeQty(' + i.id + ',-1)" ' + (i.qty <= minQ ? 'disabled' : '') + ' class="w-9 h-9 border rounded-lg font-bold disabled:opacity-40 cursor-pointer">-</button><span class="font-bold w-6 text-center">' + i.qty + '</span><button type="button" onclick="changeQty(' + i.id + ',1)" class="w-9 h-9 border rounded-lg font-bold cursor-pointer">+</button><button type="button" onclick="removeFromQuote(' + i.id + ')" class="px-2 py-1 text-xs text-red-500 font-bold cursor-pointer">×</button></div></div>';
              }).join('')) +
            '</div>' +
            (quoteCart.length ? '<div style="overscroll-behavior:none;touch-action:none" class="p-5 border-t bg-slate-50 shrink-0"><button type="button" onclick="sendWhatsQuote()" class="w-full py-3.5 rounded-xl bg-[#004d61] text-white font-bold cursor-pointer">' + esc(T_DRW.whatsappButtonLabel || 'Enviar Cotação no WhatsApp') + '</button></div>' : '') +
          '</aside>';
      }

      window.__toggleDrawer = function (val) { drawerOpen = val; render(); };
      window.__toggleMobileMenu = function () { mobileMenuOpen = !mobileMenuOpen; render(); };
      window.__openRoomModal = function (id) { modalRoomId = id; render(); };
      window.__prevSlide = function () { slideIdx = Math.max(0, slideIdx - 1); render(); };
      window.__nextSlide = function () { slideIdx += 1; render(); };
      window.__scrollPopular = function (dir) {
        var el = document.getElementById('popular-track');
        if (!el) return;
        el.scrollBy({ left: dir * Math.max(260, Math.round(el.clientWidth * 0.85)), behavior: 'smooth' });
      };

      function renderProductPage(param) {
        const p = findProductByParam(param);
        if (!p) {
          return '<section class="bg-[#F8FAFC] py-20 px-4"><div class="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4"><h1 class="text-2xl font-extrabold text-slate-900">Produto não encontrado</h1><p class="text-sm text-slate-600">O link acessado pode estar desatualizado.</p><button type="button" onclick="goCatalog(\\'todos\\',\\'todos\\',\\'todos\\')" class="px-6 py-3 rounded-xl bg-[#004d61] text-white font-semibold text-sm cursor-pointer">Ver catálogo completo</button></div></section>';
        }
        const cat = SITE_DATA.categories.find(c => c.id === p.category);
        const minQ = Math.max(1, Number(p.qtdMinima) || 1);
        const whatsMsg = fmtWa(T_WA.singleProduct || 'Olá! Gostaria de cotar na Faberminas:\\n\\n- {qty}x {name} (SKU: {sku})', {
          qty: minQ,
          name: p.name,
          sku: p.sku || '',
          measures: p.measures && p.measures !== 'Padrão comercial' ? p.measures : ''
        });
        const curatedIds = Array.isArray(p.relatedProductIds) ? p.relatedProductIds : [];
        const curated = curatedIds
          .map(rid => SITE_DATA.products.find(x => x.id === Number(rid) && x.id !== p.id))
          .filter(Boolean)
          .filter((item, idx, arr) => arr.findIndex(y => y.id === item.id) === idx)
          .slice(0, 12);
        const related = curated.length > 0
          ? curated
          : SITE_DATA.products.filter(x => x.id !== p.id).sort((a, b) => ((b.category === p.category ? 10 : 0) - (a.category === p.category ? 10 : 0)) || (a.id - b.id)).slice(0, 3);
        return '<section class="bg-[#F8FAFC] py-8 sm:py-12"><div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">' +
          '<div class="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-500">' +
            '<div><a href="javascript:void(0)" onclick="goHomeSection()" class="hover:text-[#004d61]">Início</a> / ' + (cat ? '<a href="javascript:void(0)" onclick="goCatalog(\\'' + esc(cat.id) + '\\',\\'todos\\',\\'todos\\')" class="hover:text-[#004d61]">' + esc(cat.label) + '</a> / ' : '') + '<strong class="text-[#004d61]">' + esc(p.name) + '</strong></div>' +
            '<button type="button" onclick="goCatalog(\\'todos\\',\\'todos\\',\\'todos\\')" class="font-semibold text-[#004d61] hover:underline cursor-pointer">&larr; Ver catálogo completo</button>' +
          '</div>' +
          '<div class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">' +
            (p.image
              ? '<button type="button" onclick="window.__openProductZoom(' + p.id + ')" aria-label="Ampliar foto" class="lg:col-span-5 relative w-full aspect-[4/3] rounded-xl bg-white border border-slate-200 hover:border-[#004d61]/50 flex items-center justify-center p-4 cursor-zoom-in overflow-hidden"><img src="' + esc(p.image) + '" alt="' + esc(p.name) + '" class="w-full h-full object-contain rounded-lg" /><span aria-hidden="true" class="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#004d61]/90 text-white shadow-md flex items-center justify-center">' + ZOOM_ICON_SVG + '</span></button>'
              : '<div class="lg:col-span-5 aspect-[4/3] rounded-xl bg-[#f1f5f9] border border-slate-200 flex items-center justify-center p-4"><span class="text-sm font-bold text-[#004d61]/60">' + esc(p.sku || 'FABERMINAS') + '</span></div>') +
            '<div class="lg:col-span-7 space-y-4">' +
              '<div class="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-500"><div>' + (p.sku ? '<span class="font-mono font-semibold text-[#004d61]">SKU: ' + esc(p.sku) + '</span>' : '') + '</div><button type="button" onclick="window.__shareProduct(' + JSON.stringify(p.name + ' — Faberminas').replace(/"/g, '&quot;') + ',' + JSON.stringify('Confira ' + p.name + ' na Faberminas:').replace(/"/g, '&quot;') + ')" class="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#004d61] hover:text-[#003a49] cursor-pointer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg><span id="fm-share-label">Compartilhar</span></button></div>' +
              '<h1 class="text-2xl sm:text-4xl font-extrabold text-slate-900">' + esc(p.name) + '</h1>' +
              '<p class="text-sm sm:text-base text-slate-600">' + esc(p.about || p.spec || '') + '</p>' +
              '<div class="flex flex-wrap gap-3 pt-2">' +
                '<a href="https://wa.me/' + digits(SITE_DATA.whatsapp) + '?text=' + encodeURIComponent(whatsMsg) + '" target="_blank" rel="noopener noreferrer" class="px-6 py-3 rounded-xl bg-[#004d61] hover:bg-[#003a49] text-white font-bold text-sm">' + esc(T_PROD.whatsappCtaLabel || 'Cotar agora no WhatsApp') + '</a>' +
                '<button type="button" onclick="addToQuote(' + p.id + ',' + minQ + ')" class="px-5 py-3 rounded-xl bg-white border border-[#004d61] text-[#004d61] font-bold text-sm cursor-pointer">' + esc(T_PROD.addToCartLabel || 'Adicionar à Cesta') + '</button>' +
              '</div>' +
              '<div class="pt-4 border-t border-slate-200 text-xs sm:text-sm text-slate-500">' + esc(T_PROD.trustStrip || 'Entrega própria em BH e Região · Atendimento CPF e CNPJ · Nota Fiscal') + '</div>' +
            '</div>' +
          '</div>' +
          '<section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8"><h2 class="text-xl font-bold text-[#004d61] mb-4">' + esc(T_PROD.specsTitle || 'Ficha Técnica') + '</h2><table class="w-full border-collapse text-sm">' +
            '<tr class="border-b"><th class="py-3 text-left text-slate-500 w-1/3">Produto</th><td class="py-3 text-slate-900 font-medium">' + esc(p.name) + '</td></tr>' +
            (cat ? '<tr class="border-b"><th class="py-3 text-left text-slate-500">Categoria</th><td class="py-3 text-slate-900 font-medium">' + esc(cat.label) + '</td></tr>' : '') +
            (p.measures ? '<tr class="border-b"><th class="py-3 text-left text-slate-500">Medidas / Apresentação</th><td class="py-3 text-slate-900 font-medium">' + esc(p.measures) + '</td></tr>' : '') +
            '<tr class="border-b"><th class="py-3 text-left text-slate-500">Especificação</th><td class="py-3 text-slate-900 font-medium">' + esc(p.spec || '') + '</td></tr>' +
            (p.sku ? '<tr><th class="py-3 text-left text-slate-500">Código (SKU)</th><td class="py-3 font-mono text-slate-900 font-medium">' + esc(p.sku) + '</td></tr>' : '') +
          '</table>' + (p.description ? '<div class="mt-4 pt-4 border-t text-sm text-slate-600"><strong class="text-slate-900">Aplicação e cuidados:</strong> ' + esc(p.description) + '</div>' : '') + '</section>' +
          '<section class="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">' +
            '<div class="flex flex-wrap items-center justify-between gap-3 mb-4">' +
              '<h2 class="text-xl font-bold text-[#004d61]">' + esc(T_PROD.recommendedTitle || 'Produtos recomendados') + '</h2>' +
              (related.length > 3
                ? '<div class="flex items-center gap-1.5">' +
                    '<button id="fm-rel-prev" type="button" onclick="window.__scrollRelated(-1)" aria-label="Ver recomendados anteriores" class="w-9 h-9 rounded-full border border-slate-300 bg-white text-[#004d61] hover:border-[#004d61] hover:bg-[#eef5f7] disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed">&#8249;</button>' +
                    '<button id="fm-rel-next" type="button" onclick="window.__scrollRelated(1)" aria-label="Ver próximos recomendados" class="w-9 h-9 rounded-full border border-slate-300 bg-white text-[#004d61] hover:border-[#004d61] hover:bg-[#eef5f7] disabled:opacity-35 flex items-center justify-center cursor-pointer disabled:cursor-not-allowed">&#8250;</button>' +
                  '</div>'
                : '') +
            '</div>' +
            '<div id="fm-rel-track" class="' + (related.length > 3 ? 'fm-no-scrollbar flex gap-4 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-1' : 'grid grid-cols-1 md:grid-cols-3 gap-4') + '">' +
            related.map(r =>
              '<article onclick="openProductDetail(' + r.id + ')" class="' + (related.length > 3 ? 'w-[86%] sm:w-[calc((100%-1rem)/2)] md:w-[calc((100%-2rem)/3)] shrink-0 snap-start ' : '') + 'border border-slate-200 rounded-xl bg-[#fbfdfe] p-4 flex flex-col justify-between gap-3 cursor-pointer hover:border-[#004d61]/50 transition">' +
                '<div class="space-y-2.5">' +
                  '<div class="flex items-start gap-3">' +
                    '<div class="w-16 h-16 rounded-lg bg-white border border-slate-200 flex items-center justify-center shrink-0 overflow-hidden p-1">' +
                      (r.image ? '<img src="' + esc(r.image) + '" alt="' + esc(r.name) + '" class="w-full h-full object-contain" />' : '<span class="text-[10px] font-bold text-[#004d61]/50">ITEM</span>') +
                    '</div>' +
                    '<div class="min-w-0 flex-1">' + (r.sku ? '<span class="block font-mono text-[11px] text-[#004d61]">SKU: ' + esc(r.sku) + '</span>' : '') + '<h3 class="font-bold text-slate-900 text-sm line-clamp-2">' + esc(r.name) + '</h3></div>' +
                  '</div>' +
                  '<p class="text-xs text-slate-600 line-clamp-2">' + esc(r.about || r.spec || '') + '</p>' +
                '</div>' +
                '<button type="button" onclick="event.stopPropagation();addToQuote(' + r.id + ')" class="w-full py-2 rounded-lg bg-[#e6f2f5] hover:bg-[#cce5eb] text-[#004d61] font-semibold text-xs cursor-pointer">+ ' + esc(T_PROD.recommendedCtaLabel || 'Adicionar à cotação') + '</button>' +
              '</article>'
            ).join('') +
          '</div></section>' +
        '</div></section>';
      }

      function renderFloatingAssistants() {
        const waBase = T_WA.floatingContact || 'Olá! Vim pelo site da FaberMinas e gostaria de atendimento.';
        const waHref = 'https://wa.me/' + digits(SITE_DATA.whatsapp) + '?text=' + encodeURIComponent(waBase);
        const hasUserMsg = chatMsgs.some(m => m.sender === 'user');
        const qrButtonsInitial = CHAT_QUICK_REPLIES.map((rule, idx) => '<button type="button" onclick="window.__chatQuickReply(' + idx + ')" class="text-left text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 cursor-pointer">' + esc(rule.label) + '</button>').join('');
        const qrButtonsBar = CHAT_QUICK_REPLIES.map((rule, idx) => '<button type="button" onclick="window.__chatQuickReply(' + idx + ')" class="whitespace-nowrap shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 cursor-pointer">' + esc(rule.label) + '</button>').join('');

        const chatCard = chatOpen ? '<div style="width:min(400px,calc(100vw - 2rem));height:min(88vh,720px);border-radius:16px" class="bg-white shadow-2xl border border-slate-200 overflow-hidden flex flex-col">' +
          '<div class="bg-[#004d61] text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">' +
            '<div><p class="text-sm font-bold leading-tight">' + esc(T_BOT.title || 'Assistente FaberMinas') + '</p><p class="text-[11px] text-white/80">' + esc(T_BOT.subtitle || 'Atendimento rápido online') + '</p></div>' +
            '<button type="button" onclick="window.__toggleChat()" aria-label="Fechar assistente" class="w-8 h-8 rounded-lg hover:bg-white/15 font-bold cursor-pointer">×</button>' +
          '</div>' +
          '<div id="fm-chat-body" style="overscroll-behavior:contain;touch-action:pan-y" class="flex-1 min-h-0 p-4 space-y-2.5 bg-[#F8FAFC] overflow-y-auto">' +
            chatMsgs.map(m => '<div class="flex flex-col ' + (m.sender === 'user' ? 'items-end' : 'items-start') + '">' +
              '<div class="max-w-[88%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed whitespace-pre-line ' + (m.sender === 'user' ? 'bg-[#004d61] text-white' : 'bg-white text-slate-700 border border-slate-200') + '">' + esc(m.text) + '</div>' +
              (m.prods && m.prods.length ? '<div class="mt-1 flex flex-col gap-1 w-full max-w-[88%]">' + m.prods.map(p => '<button type="button" onclick="window.__toggleChat();openProductDetail(' + p.id + ')" class="text-left px-3 py-1 rounded-xl bg-white hover:bg-[#eef5f7] border border-[#004d61]/25 text-xs font-semibold text-[#004d61] cursor-pointer truncate">Ver: ' + esc(p.name) + (p.sku ? ' (' + esc(p.sku) + ')' : '') + '</button>').join('') + '</div>' : '') +
              (m.cta ? '<a href="https://wa.me/' + digits(SITE_DATA.whatsapp) + '?text=' + encodeURIComponent(m.qText ? waBase + '\\n\\nDúvida: ' + m.qText : waBase) + '" target="_blank" rel="noopener noreferrer" class="mt-1 inline-flex items-center px-3 py-1 rounded-xl bg-[#004d61] text-white text-xs font-bold">' + esc(T_BOT.whatsappContinueLabel || 'Continuar no WhatsApp') + '</a>' : '') +
            '</div>').join('') +
            (!hasUserMsg && qrButtonsInitial ? '<div class="pt-1 flex flex-wrap gap-1.5">' + qrButtonsInitial + '</div>' : '') +
          '</div>' +
          (hasUserMsg && qrButtonsBar ? '<div class="relative bg-white border-t border-slate-200 flex items-center shrink-0">' +
            '<button id="fm-chips-prev" type="button" onclick="window.__scrollChatChips(-1)" aria-label="Ver sugestões anteriores" style="display:none" class="ml-1.5 w-6 h-6 rounded-full bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 shadow-xs items-center justify-center shrink-0 cursor-pointer">&#8249;</button>' +
            '<div id="fm-chat-chips" class="fm-no-scrollbar flex-1 min-w-0 px-2.5 py-2 flex flex-nowrap overflow-x-auto gap-2 select-none cursor-grab">' + qrButtonsBar + '</div>' +
            '<button id="fm-chips-next" type="button" onclick="window.__scrollChatChips(1)" aria-label="Ver mais sugestões" style="display:none" class="mr-1.5 w-6 h-6 rounded-full bg-white hover:bg-[#eef5f7] text-[#004d61] border border-[#004d61]/25 shadow-xs items-center justify-center shrink-0 cursor-pointer">&#8250;</button>' +
          '</div>' : '') +
          '<form onsubmit="window.__chatSubmit(event)" class="p-2.5 bg-white border-t ' + (hasUserMsg && qrButtonsBar ? 'border-slate-100' : 'border-slate-200') + ' flex gap-2">' +
            '<input id="fm-chat-input" type="text" placeholder="' + esc(T_BOT.inputPlaceholder || 'Digite sua dúvida...') + '" class="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-300 bg-slate-50 focus:outline-none" />' +
            '<button type="submit" class="px-3 py-2 rounded-xl bg-[#004d61] text-white text-xs font-bold cursor-pointer">Enviar</button>' +
          '</form>' +
        '</div>' : '';

        return '<div id="fm-floating-assistants" class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 flex flex-col items-end gap-3 z-30' + (chatOpen ? ' sm:flex-row sm:items-end' : '') + '" style="will-change:transform">' +
          chatCard +
          '<div class="flex gap-3 shrink-0 ' + (chatOpen ? 'flex-row items-center sm:flex-col sm:items-end' : 'flex-col items-end') + '">' +
          '<button type="button" onclick="window.__toggleChat()" title="' + esc(T_BOT.tooltip || 'Assistente FaberMinas') + '" aria-label="' + esc(T_BOT.tooltip || 'Assistente FaberMinas') + '" style="width:58px;height:58px" class="rounded-full bg-[#004d61] hover:bg-[#003a49] text-white border-2 border-white shadow-xl flex items-center justify-center cursor-pointer">' +
            (chatOpen ? '<span class="text-2xl font-bold leading-none">×</span>' : '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="3"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M9 13v2"/><path d="M15 13v2"/></svg>') +
          '</button>' +
          '<a href="' + waHref + '" target="_blank" rel="noopener noreferrer" aria-label="Falar pelo WhatsApp" title="Falar no WhatsApp" style="width:68px;height:68px;background:#004d61" class="rounded-full text-white border-2 border-white shadow-2xl flex items-center justify-center cursor-pointer">' +
            '<svg width="36" height="36" viewBox="0 0 32 32" fill="currentColor"><path d="M16.01 3C8.84 3 3 8.83 3 16c0 2.5.71 4.92 2.04 7.02L3.3 28.7l5.86-1.71A12.94 12.94 0 0 0 16.01 29C23.17 29 29 23.17 29 16S23.17 3 16.01 3Zm0 23.62c-2.17 0-4.29-.58-6.13-1.69l-.44-.26-3.48 1.02 1.05-3.39-.29-.46A10.55 10.55 0 0 1 5.38 16c0-5.86 4.77-10.62 10.63-10.62 5.85 0 10.61 4.76 10.61 10.62 0 5.86-4.76 10.62-10.61 10.62Zm5.82-7.95c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.72.16-.21.32-.82 1.03-1.01 1.24-.18.21-.37.24-.69.08-.32-.16-1.35-.5-2.57-1.59-.95-.85-1.59-1.89-1.78-2.21-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.56-.08-.16-.72-1.72-.98-2.36-.26-.62-.52-.54-.72-.55h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.56 1.14 3.07 1.3 3.29.16.21 2.25 3.43 5.44 4.81.76.33 1.35.53 1.82.67.76.24 1.46.21 2.01.13.61-.09 1.88-.77 2.15-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37Z"/></svg>' +
          '</a>' +
          '</div>' +
        '</div>';
      }

      function render() {
        parseHash();
        syncBodyLock();
        const footer = '<footer class="relative z-40 bg-[#004d61] text-white py-10"><div class="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between gap-4 text-sm">' +
          '<div><p class="font-bold">' + esc(SITE_DATA.legalName) + ' • CNPJ: ' + esc(SITE_DATA.cnpj) + '</p><p class="text-white/80 mt-1">' + esc(T_FTR.description || '') + '</p><p class="text-white/75 mt-1">' + esc(T_FTR.copyrightText || '© 2026 Faberminas. Todos os direitos reservados.') + '</p></div>' +
          '<p class="text-white/80 whitespace-pre-line">' + esc(SITE_DATA.address) + '</p>' +
          '<div class="sr-only"><h2>FaberMinas Distribuidora de Materiais Hospitalares em Belo Horizonte</h2><p>Fornecimento para hospitais, clínicas, consultórios (CNPJ) e cuidados domiciliares (CPF) em BH e Região Metropolitana: colares cervicais, talas metálicas, splints intranasais, malha tubular, meia térmica, fraldas infantis, neonatais e geriátricas, absorventes pós-operatórios, toucas TNT, berços de isopor para ampolas, caixas térmicas e itens neonatais.</p></div>' +
        '</div></footer>';

        const mainHtml = route.startsWith('#/produto/')
          ? renderProductPage(route.slice('#/produto/'.length).split('?')[0])
          : (route.startsWith('#/produtos') ? renderCatalog() : renderHome());
        document.getElementById('app').innerHTML = renderHeader() + '<main>' + mainHtml + '</main>' + footer;
        document.getElementById('portal-root').innerHTML = renderFloatingAssistants() + renderDrawer() + renderRoomModal() + renderProductDetailModal() + renderImageZoomLightbox();
        wireChatChips();
        wireRelatedCarousel();
      }

      window.__scrollRelated = function (dir) {
        var el = document.getElementById('fm-rel-track');
        if (!el) return;
        var card = el.querySelector('article');
        var step = card ? card.offsetWidth + 16 : Math.max(260, el.clientWidth * 0.85);
        el.scrollBy({ left: dir * step, behavior: 'smooth' });
      };
      function wireRelatedCarousel() {
        var el = document.getElementById('fm-rel-track');
        var prevBtn = document.getElementById('fm-rel-prev');
        var nextBtn = document.getElementById('fm-rel-next');
        if (!el || !prevBtn || !nextBtn) return;
        function syncArrows() {
          var maxScroll = el.scrollWidth - el.clientWidth;
          prevBtn.disabled = el.scrollLeft <= 4;
          nextBtn.disabled = maxScroll - el.scrollLeft <= 4;
        }
        el.addEventListener('scroll', syncArrows, { passive: true });
        window.requestAnimationFrame(syncArrows);
      }

      window.__scrollChatChips = function (dir) {
        var el = document.getElementById('fm-chat-chips');
        if (!el) return;
        el.scrollBy({ left: dir * 170, behavior: 'smooth' });
      };
      function wireChatChips() {
        var el = document.getElementById('fm-chat-chips');
        var prevBtn = document.getElementById('fm-chips-prev');
        var nextBtn = document.getElementById('fm-chips-next');
        if (!el) return;
        function syncArrows() {
          var maxScroll = el.scrollWidth - el.clientWidth;
          if (prevBtn) prevBtn.style.display = el.scrollLeft > 2 ? 'flex' : 'none';
          if (nextBtn) nextBtn.style.display = maxScroll - el.scrollLeft > 2 ? 'flex' : 'none';
        }
        el.addEventListener('wheel', function (e) {
          if (el.scrollWidth <= el.clientWidth) return;
          if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
            e.preventDefault();
            el.scrollLeft += e.deltaY;
          }
        }, { passive: false });
        el.addEventListener('scroll', syncArrows, { passive: true });
        var dragging = false, startX = 0, startLeft = 0, moved = false;
        el.addEventListener('mousedown', function (e) {
          if (e.button !== 0) return;
          dragging = true; startX = e.clientX; startLeft = el.scrollLeft; moved = false;
        });
        el.addEventListener('mousemove', function (e) {
          if (!dragging) return;
          var dx = e.clientX - startX;
          if (Math.abs(dx) > 5) moved = true;
          if (moved) el.scrollLeft = startLeft - dx;
        });
        function stopDrag() { dragging = false; }
        el.addEventListener('mouseup', stopDrag);
        el.addEventListener('mouseleave', stopDrag);
        el.addEventListener('click', function (e) {
          if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
        }, true);
        window.requestAnimationFrame(syncArrows);
      }

      var fmFloatRaf = null;
      function updateFloatingAssistantsPosition() {
        fmFloatRaf = null;
        var el = document.getElementById('fm-floating-assistants');
        if (!el) return;
        var header = document.querySelector('header');
        var footer = document.querySelector('footer');
        var baseBottom = parseFloat(window.getComputedStyle(el).bottom) || 24;
        var viewportHeight = window.innerHeight;
        var headerBottom = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0;
        var desiredLift = footer ? Math.max(0, Math.round(viewportHeight - footer.getBoundingClientRect().top + 16 - baseBottom)) : 0;
        el.style.transform = desiredLift > 0 ? 'translate3d(0, -' + desiredLift + 'px, 0)' : 'translate3d(0, 0, 0)';
        var fullyBehindHeader = viewportHeight - baseBottom - desiredLift <= headerBottom;
        el.style.pointerEvents = fullyBehindHeader ? 'none' : '';
        el.style.visibility = fullyBehindHeader ? 'hidden' : '';
      }
      function scheduleFloatingUpdate() {
        if (fmFloatRaf !== null) return;
        fmFloatRaf = window.requestAnimationFrame(updateFloatingAssistantsPosition);
      }
      window.addEventListener('scroll', scheduleFloatingUpdate, { passive: true });
      window.addEventListener('resize', scheduleFloatingUpdate, { passive: true });
      window.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && zoomImage) window.__closeImageZoom();
      });
      window.addEventListener('hashchange', function () {
        render();
        scheduleFloatingUpdate();
      });
      render();
      scheduleFloatingUpdate();
    })();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'index.html';
  anchor.click();
  URL.revokeObjectURL(url);
}
