// Utilidades y piezas comunes (cabecera, pie, huecos) de la tienda.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
export const SITE = 'https://www.monacobarberia.com';
export const IG_URL = 'https://www.instagram.com/monacobarbershop.oficial/';
export const IG_HANDLE = '@monacobarbershop.oficial';

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const isPending = (t) => /^\[Pendiente/.test(t || '');
// Un producto es "real" (se indexa y entra en llms.txt) si tiene nombre, foto y precio.
export const isReal = (p) => !isPending(p.nombre) && p.imagenes.length > 0 && p.precio != null;
// Importes de envío (céntimos) leídos de tienda/productos.json
export const ENVIO = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../../tienda/productos.json'), 'utf8')).envio;
export const eur = (c) => (c / 100).toFixed(2);
export const precioHtml = (p) => (p.precio == null
  ? '<span class="price-soon">Precio próximamente</span>'
  : (p.precio / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' }));
// Variantes responsive de las fotos (tools/img-variantes.py). Sin manifiesto o sin variante: ''.
const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '../..');
let VARIANTES = null;
export function imgSet(src, sizes) {
  if (VARIANTES === null) {
    try { VARIANTES = JSON.parse(readFileSync(join(RAIZ, 'assets/tienda/productos/variantes.json'), 'utf8')); } catch { VARIANTES = {}; }
  }
  const e = Object.prototype.hasOwnProperty.call(VARIANTES, src) ? VARIANTES[src] : null;
  if (!e || !e.v || !e.v['400'] || !e.v['600']) return '';
  if (![src, e.v['400'], e.v['600']].every((f) => existsSync(join(RAIZ, f)))) return '';
  const v8 = e.v['800'] && existsSync(join(RAIZ, e.v['800'])) ? `${esc(e.v['800'])} 800w, ` : '';
  return ` srcset="${esc(e.v['400'])} 400w, ${esc(e.v['600'])} 600w, ${v8}${esc(src)} ${e.w}w" sizes="${esc(sizes)}"`;
}
export const SIZES_CARD = '(max-width: 900px) 78vw, 300px';
export const eurEs = (c) => (c % 100 === 0 ? String(c / 100) : eur(c).replace('.', ','));

// Hueco de bloque con proporción real
export const hueco = (label, ar = '1/1', extra = '') =>
  `<div class="hueco" style="--ar:${ar}"${extra}>[Pendiente: ${esc(label)}]</div>`;
// Hueco en línea
export const huecoIn = (label) => `<span class="hueco-in">[Pendiente: ${esc(label)}]</span>`;
// Texto que puede ser hueco (nombre sin definir)
export const txt = (t) => (isPending(t) ? `<span class="hueco-in">${esc(t)}</span>` : esc(t));
export const CATS = [['peinado', 'Peinado'], ['champus', 'Champús'], ['barba', 'Barba'], ['tratamientos', 'Tratamientos'], ['packs', 'Packs']];
const catLinks = () => CATS.map(([id, n]) => `<li><a href="/tienda/productos#${id}">${n}</a></li>`).join('') + '<li><a href="/tienda/productos">Ver todo</a></li>';
export const cardSub = (p) => `${esc(p.marca)}${p.formato ? ' · ' + esc(p.formato) : ''}`;
export const productUrl = (p) => `/tienda/producto/${p.slug}`;

// El build activa el enlace "Blog" del pie solo si hay posts aprobados.
let BLOG = false;
export const setHayBlog = (v) => { BLOG = !!v; };

// gtag() y la cola de Clarity se definen ya; los scripts (gtag/js y Clarity) se piden tras
// la carga de la página o la primera interacción, lo que llegue antes. Lo registrado antes
// espera en dataLayer / clarity.q y se envía al llegar el script (velocidad móvil, tarea 07).
const GA = `<!-- Google tag (gtag.js), carga diferida -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-EHWP4106KW', (function () { try { var q = location.search; if (/[?&]interno=1/.test(q)) localStorage.setItem('mb_interno', '1'); if (/[?&]interno=0/.test(q)) localStorage.removeItem('mb_interno'); return localStorage.getItem('mb_interno') ? { traffic_type: 'internal' } : {}; } catch (e) { return {}; } })());
  window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
  (function (w, d) {
    var hecho = false, evs = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    function js(src) { var s = d.createElement('script'); s.async = true; s.src = src; d.head.appendChild(s); }
    function cargar() {
      if (hecho) return; hecho = true;
      evs.forEach(function (e) { w.removeEventListener(e, cargar, true); });
      w.removeEventListener('load', cargar);
      js('https://www.googletagmanager.com/gtag/js?id=G-EHWP4106KW');
      js('https://www.clarity.ms/tag/y8hbbvzzyc');
    }
    evs.forEach(function (e) { w.addEventListener(e, cargar, { capture: true, passive: true }); });
    if (d.readyState === 'complete') cargar(); else w.addEventListener('load', cargar);
  })(window, document);
</script>`;

export function page({ title, description, path, bodyAttrs = '', bodyClass = '', main, productos, jsonld = [], noindex = false, ogType = 'website', image = null, hayBlog = BLOG, preloadImg = null }) {
  const img = image || { url: `${SITE}/assets/tienda/og-tienda.jpg`, width: 1200, height: 630, alt: 'Pack Textura de Mónaco Barbershop: spray de sal y polvo texturizante' };
  const ld = jsonld.map((o) => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n</script>`).join('\n');
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex, nofollow">\n' : ''}<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="Mónaco Barbershop">
<meta property="og:locale" content="es_ES">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}">
<meta property="og:image" content="${img.url}">
<meta property="og:image:width" content="${img.width}">
<meta property="og:image:height" content="${img.height}">
<meta property="og:image:alt" content="${esc(img.alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${img.url}">
${GA}
<link rel="icon" type="image/x-icon" href="/assets/favicon.ico?v=20260826">
<link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon-32.png?v=20260826">
<link rel="icon" type="image/png" sizes="512x512" href="/assets/favicon-512.png?v=20260826">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png?v=20260826">
<link rel="preload" as="font" type="font/woff2" href="/fonts/fraunces-normal-500-600.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/fonts/inter-400-500-600.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="/fonts/jost-400-500.woff2" crossorigin>
<link rel="stylesheet" href="/tienda/tienda.css">
${preloadImg ? `<link rel="preload" as="image" href="${esc(preloadImg)}" fetchpriority="high">\n` : ''}${ld}
</head>
<body class="${bodyClass}" ${bodyAttrs}>
<a class="skip-link" href="#main">Saltar al contenido</a>
<div class="promo">Preparamos tu pedido en 24-48 h · Recogida gratis en la barbería</div>
${header(productos)}
<main id="main">
${main}
</main>
${footer(productos, hayBlog)}
<script src="/tienda/tienda.js" defer></script>
</body>
</html>
`;
}

export function header(productos) {
  const subs = catLinks();
  return `<header class="header">
  <div class="wrap">
    <a class="logo" href="/tienda" aria-label="Mónaco Barbershop, tienda"><img src="/assets/logo-wordmark-nav.png" alt="Mónaco Barbershop" width="128" height="34"></a>
    <nav class="nav" id="nav" aria-label="Principal">
      <ul class="nav-list">
        <li class="has-sub"><button type="button" class="nav-btn" aria-expanded="false" aria-controls="sub-productos">Productos <span class="chev" aria-hidden="true"></span></button>
          <ul class="sub" id="sub-productos">${subs}</ul></li>
        <li><a href="/tienda#mas-vendidos">Más vendidos</a></li>
        <li><a href="/tienda#packs">Packs</a></li>
        <li class="has-sub has-sub--end"><button type="button" class="nav-btn" aria-expanded="false" aria-controls="sub-barberia">La barbería <span class="chev" aria-hidden="true"></span></button>
          <ul class="sub" id="sub-barberia"><li><a href="/#servicios">Servicios</a></li><li><a href="/about">Quiénes somos</a></li><li><a href="/tienda">Tienda</a></li><li><a href="/blog">Blog</a></li><li><a href="/#donde-encontrarnos">Dónde encontrarnos</a></li><li><a href="/contact">Contacto</a></li><li><a href="/">Inicio de la barbería</a></li></ul></li>
      </ul>
    </nav>
    <div class="head-actions">
      <button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav">Menú</button>
      <button type="button" class="cart-btn" data-open-cart aria-label="Abrir carrito" aria-controls="cart-panel"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span class="cart-count" data-n="0" aria-live="polite">0</span></button>
    </div>
  </div>
</header>`;
}

export function footer(productos, hayBlog = BLOG) {
  const tienda = catLinks();
  return `<footer class="footer">
  <div class="wrap">
    <div class="foot-top">
      <div><span class="it">Sigue en contacto</span><a class="link-ul" href="/contact">Escríbenos</a></div>
      <div class="foot-cols">
        <div><h2>Tienda</h2><ul>${tienda}</ul></div>
        <div><h2>Mónaco</h2><ul>
          <li><a href="/">La barbería</a></li>
          <li><a href="/about">Quiénes somos</a></li>${hayBlog ? '\n          <li><a href="/blog">Blog</a></li>' : ''}
          <li><a href="/contact">Contacto</a></li>
          <li><a class="foot-ig" href="${IG_URL}" rel="noopener" target="_blank"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.9"/><circle cx="17.1" cy="6.9" r=".6" fill="currentColor" stroke="none"/></svg>Instagram</a></li></ul></div>
        <div><h2>Ayuda</h2><ul>
          <li><a href="/tienda/envios-devoluciones">Envíos y devoluciones</a></li>
          <li><a href="/tienda/desistir">Desistir del contrato aquí</a></li>
          <li><a href="/tienda/condiciones">Condiciones</a></li>
          <li><a href="/aviso-legal">Aviso legal</a></li>
          <li><a href="/privacy">Privacidad</a></li></ul></div>
      </div>
    </div>
    <div class="foot-word"><img src="/assets/tienda/wordmark-verde.svg" alt="Mónaco Barbershop" width="1014" height="390"></div>
    <div class="foot-legal"><span>&copy; 2026 Mónaco Barbershop</span><span><a href="/aviso-legal">Aviso legal</a> · <a href="/privacy">Privacidad</a></span></div>
  </div>
</footer>`;
}

// Tarjeta de producto
// Pack: suma de lo que incluye (con "elige", la opción más barata y "desde"). Texto, nunca precio tachado (Omnibus).
export function ahorroPack(p, productos) {
  if (p.categoria !== 'packs' || p.precio == null || !Array.isArray(productos)) return '';
  const precio = (id) => { const x = productos.find((y) => y.id === id); return x ? x.precio : null; };
  const eur = (c) => (c / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
  let suma = 0;
  for (const id of p.incluye || []) { const v = precio(id); if (v == null) return ''; suma += v; }
  for (const g of p.elige || []) {
    const v = g.opciones.map(precio).filter((x) => x != null);
    if (!v.length) return '';
    suma += Math.min(...v);
  }
  if (suma <= p.precio) return '';
  const desde = (p.elige || []).length > 0;
  return desde
    ? `<p class="pack-ahorro">Por separado, desde ${eur(suma)}. Te ahorras al menos ${eur(suma - p.precio)}</p>`
    : `<p class="pack-ahorro">Por separado: ${eur(suma)}. Te ahorras ${eur(suma - p.precio)}</p>`;
}

export function card(p, list, index, productos) {
  const media = p.imagenes && p.imagenes[0]
    ? `<img src="${esc(p.imagenes[0])}"${imgSet(p.imagenes[0], SIZES_CARD)} alt="${esc(p.nombre)}" width="1000" height="1000" loading="lazy">`
    : hueco('foto del producto', '1/1');
  return `<a class="card" href="${productUrl(p)}" data-cat="${p.categoria}" data-list="${list}" data-item="${p.id}" data-index="${index}">
    <div class="card-media"${p.textura ? ` data-tex="${p.textura}"` : ''}>${media}</div>
    ${p.etiqueta ? `<span class="tag">${esc(p.etiqueta)}</span>` : ''}
    <h3>${txt(p.nombre)}</h3>
    <p class="card-sub">${cardSub(p)}</p>
    <div class="price" data-price-for="${p.id}">${precioHtml(p)}</div>
    ${ahorroPack(p, productos)}
  </a>`;
}

export function carousel(cards, cls = '', label = 'Carrusel') {
  return `<div class="carousel" role="region" aria-label="${esc(label)}">
  <div class="car-track ${cls}">
${cards.join('\n')}
  </div>
  <div class="car-ui"><div class="car-bar" aria-hidden="true"><span></span></div>
    <div class="car-arrows"><button type="button" class="car-arrow prev" aria-label="Anterior"></button><button type="button" class="car-arrow next" aria-label="Siguiente"></button></div></div>
</div>`;
}

export const sectionTitle = (it, caps, href) => {
  const inner = `${it ? `<span class="it">${esc(it)}</span>` : ''}<span class="caps">${esc(caps)}</span>`;
  return `<h2 class="sec-title">${href ? `<a href="${href}">${inner}</a>` : inner}</h2>`;
};
