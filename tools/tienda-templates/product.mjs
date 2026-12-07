import { precioHtml, page, ahorroPack, hueco, huecoIn, txt, esc, isPending, isReal, ENVIO, eur, eurEs, productUrl, cardSub, CATS, SITE, imgSet } from './lib.mjs';

const sec = (id, title, inner, cls = '', hiddenMsg = '') => `${hiddenMsg ? `<!-- Oculta hasta ${hiddenMsg}: quitar "hidden" para mostrarla -->\n` : ''}<section class="pdp-sec ${cls}"${id ? ` id="${id}"` : ''}${hiddenMsg ? ' hidden' : ''}><div class="wrap">${title ? `<h2 class="sec-title"><span class="caps">${esc(title)}</span></h2>` : ''}${inner}</div></section>`;

export function product(p, productos, posts = []) {
  const n = p.slug.replace(/^producto-/, '');
  const real = isReal(p);
  const hasImg = p.imagenes.length > 0;
  const src = p.video_de ? (productos || []).find((x) => x.id === p.video_de) : null;
  const vid = p.video ? { ...p.video, pasos: p.pasos, titulo_sec: 'Cómo usarlo' } : src && src.video && src.pasos ? { ...src.video, pasos: src.pasos, titulo_sec: 'Cómo usar el ' + src.nombre.toLowerCase() } : null;
  const mainMedia = hasImg ? `<img id="g-main-img" src="${esc(p.imagenes[0])}" alt="${esc(p.nombre)}" width="800" height="800">` : hueco('foto principal del producto', '1/1');
  const thumbs = hasImg
    ? p.imagenes.map((src, i) => `<button type="button" class="g-thumb" data-src="${esc(src)}" aria-label="Ver foto ${i + 1}"><img src="${esc(src)}"${imgSet(src, '120px')} alt="${esc(p.nombre)}, foto ${i + 1}" width="120" height="120" loading="lazy"></button>`).join('')
    : [1, 2, 3, 4].map((i) => `<div>${hueco('miniatura ' + i, '1/1')}</div>`).join('');

  const catName = (CATS.find(([id]) => id === p.categoria) || [, p.categoria])[1];
  const incluye = (p.incluye || []).map((id) => productos.find((x) => x.id === id)).filter(Boolean);
  const elige = p.elige || [];
  const eligeOpts = (g) => g.opciones.map((id) => productos.find((x) => x.id === id)).filter(Boolean);
  const eligeHtml = elige.map((g, i) => `<fieldset class="pack-elige"><legend>${esc(g.etiqueta)}</legend><label for="elige-${i}" class="elige-label">Elige tu ${esc(g.etiqueta.toLowerCase())}</label><select id="elige-${i}" name="${esc(g.etiqueta)}" data-elige="${esc(g.etiqueta)}">${eligeOpts(g).map((x) => `<option value="${esc(x.id)}">${esc(x.nombre)}</option>`).join('')}</select></fieldset>`).join('');
  const delBlog = posts.filter((x) => x.producto === p.slug || (x.secundarios || []).includes(p.slug));
  const crumbName = isPending(p.nombre) ? `Producto ${n}` : p.nombre;
  const ld = [{
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Mónaco', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'Tienda', item: SITE + '/tienda' },
      { '@type': 'ListItem', position: 3, name: catName, item: SITE + '/tienda/productos#' + p.categoria },
      { '@type': 'ListItem', position: 4, name: crumbName, item: SITE + productUrl(p) },
    ],
  }];
  if (real) {
    const rango = (a, b) => ({ '@type': 'PostalCodeRangeSpecification', postalCodeBegin: a, postalCodeEnd: b });
    const envio = (importe, rangos, dias) => ({
      '@type': 'OfferShippingDetails',
      shippingRate: { '@type': 'MonetaryAmount', value: eur(importe), currency: 'EUR' },
      shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'ES', postalCodeRange: rangos },
      deliveryTime: {
        '@type': 'ShippingDeliveryTime',
        handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
        transitTime: { '@type': 'QuantitativeValue', minValue: dias[0], maxValue: dias[1], unitCode: 'DAY' },
      },
    });
    const gratis = p.precio >= ENVIO.umbral_gratis;
    const offers = {
      '@type': 'Offer', url: SITE + productUrl(p), priceCurrency: 'EUR', price: (p.precio / 100).toFixed(2), availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', '@id': SITE + '/#barbershop', name: 'Mónaco Barbershop' },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy', applicableCountry: 'ES',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14,
        returnMethod: ['https://schema.org/ReturnByMail', 'https://schema.org/ReturnInStore'],
        returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility',
      },
    };
    if (!p.solo_recogida) {
      offers.shippingDetails = [
        envio(gratis ? 0 : ENVIO.peninsula, [rango('01000', '06999'), rango('08000', '34999'), rango('36000', '37999'), rango('39000', '50999')], [3, 6]),
        envio(ENVIO.baleares, [rango('07000', '07999')], [4, 7]),
      ];
    }
    ld.push({
      '@context': 'https://schema.org', '@type': 'Product', name: p.nombre,
      ...(p.resumen ? { description: p.resumen } : {}),
      sku: p.id,
      image: p.imagenes.map((i) => (i.startsWith('http') ? i : SITE + i)),
      brand: { '@type': 'Brand', name: p.marca },
      offers,
    });
  }

  const hasFaq = Array.isArray(p.faq) && p.faq.length > 0;
  const faq = hasFaq ? p.faq.map((x) => `<details class="acc"><summary>${esc(x.p)}</summary><div class="acc-body"><p>${esc(x.r)}</p></div></details>`).join('') : [1, 2, 3, 4, 5, 6].map((i) => `<details class="acc"><summary>${huecoIn('pregunta ' + i)}</summary><div class="acc-body">${hueco('respuesta ' + i, '16/4')}</div></details>`).join('');

  const main = `
<div class="wrap"><nav class="crumbs" aria-label="Migas de pan"><a href="/">Mónaco</a> / <a href="/tienda">Tienda</a> / <a href="/tienda/productos#${p.categoria}">${esc(catName)}</a> / <span>${txt(crumbName)}</span></nav></div>
<section class="wrap pdp" aria-label="Producto">
  <div class="gallery">
    <div class="g-main"${p.textura ? ` data-tex="${p.textura}"` : ''}>${mainMedia}</div>
    ${hasImg && p.imagenes.length < 2 ? '' : `<div class="g-thumbs">${thumbs}</div>`}
  </div>
  <div class="pdp-info">
    <h1>${txt(p.nombre)}</h1>
    <p class="card-sub">${cardSub(p)}</p>
    <p>${esc(p.descripcion)}</p>
    <ul class="benefits">${p.beneficios.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>
    ${incluye.length || elige.length ? `<div class="incluye"><h2>Incluye</h2><ul>${incluye.map((x) => `<li><a href="${productUrl(x)}">${esc(x.nombre)}</a></li>`).join('')}${elige.map((g) => `<li class="incluye-elige">${esc(g.etiqueta)} a elegir</li>`).join('')}</ul></div>` : ''}
    <div class="pdp-price" data-price-for="${p.id}">${precioHtml(p)}</div>
    ${ahorroPack(p, productos)}
    ${eligeHtml}
    <div class="buy">
      <div class="qty" role="group" aria-label="Cantidad"><button type="button" data-pdp-q="-1" aria-label="Menos">&minus;</button><output id="pdp-qty" aria-live="polite">1</output><button type="button" data-pdp-q="1" aria-label="Más">+</button></div>
      <button type="button" class="btn" id="add-main" data-add="${p.id}" data-add-label="1" disabled>${p.precio != null ? 'Añadir al carrito' : 'Precio próximamente'}</button>
    </div>
    ${p.solo_recogida ? '<p class="pdp-pickup"><strong>Solo recogida en la barbería:</strong> es un aerosol y no se puede enviar por mensajería.</p>' : ''}
    <p>Preparamos tu pedido en 24-48 h. Envío gratis en pedidos de 45 € o más. Recogida gratis en la barbería.</p>
    <div>
      ${p.ingredientes ? `<details class="acc"><summary>Ingredientes</summary><div class="acc-body"><p>${esc(p.ingredientes)}</p></div></details>` : ''}
      ${p.modo_uso ? `<details class="acc"><summary>Modo de uso</summary><div class="acc-body"><p>${esc(p.modo_uso)}</p></div></details>` : ''}
      ${p.advertencias ? `<details class="acc"><summary>Advertencias</summary><div class="acc-body"><p>${esc(p.advertencias)}</p></div></details>` : ''}
      ${p.fabricante ? `<details class="acc"><summary>Fabricante y responsable en la UE</summary><div class="acc-body"><p>${esc(p.fabricante)}</p></div></details>` : ''}
    </div>
    <!-- Oculto hasta tener reseñas de clientes: quitar "hidden" para mostrarlo -->
    <div hidden>
      <div>${hueco('reseña destacada', '16/6')}</div>
      <a class="more-reviews" href="#resenas">Ver reseñas</a>
    </div>
  </div>
</section>

${sec('resultados', 'Resultados reales', `<div class="split">${hueco('antes', '3/4')}${hueco('después', '3/4')}</div>`, 'sec-alt', 'tener fotos de antes y después')}
${sec('cifras', 'Cifras', `<div class="stats">${[1, 2, 3].map((i) => hueco('cifra ' + i, '4/3')).join('')}</div>`, '', 'tener cifras reales')}
${vid
  ? sec('como-usarlo', vid.titulo_sec, `<div class="split"><div class="steps">${vid.pasos.map((x) => `<div><h3>${esc(x.titulo)}</h3><p>${esc(x.texto)}</p></div>`).join('')}</div><figure class="pdp-video"><video controls playsinline preload="none" poster="${esc(vid.poster)}" width="720" height="1280" aria-label="${esc(vid.titulo)}"><source src="${esc(vid.src)}" type="video/mp4"></video></figure></div>`, 'sec-alt')
  : p.pasos
  ? sec('como-usarlo', 'Cómo usarlo', `<div class="steps steps-full">${p.pasos.map((x) => `<div><h3>${esc(x.titulo)}</h3><p>${esc(x.texto)}</p></div>`).join('')}</div>`, 'sec-alt')
  : sec('como-usarlo', 'Cómo usarlo', `<div class="split"><div class="steps">${[1, 2, 3, 4].map((i) => `<div><h3>${huecoIn('paso ' + i)}</h3>${hueco('texto del paso ' + i, '16/7')}</div>`).join('')}</div>${hueco('vídeo de uso', '9/16')}</div>`, 'sec-alt', 'tener el modo de uso')}
${sec('evolucion', 'Evolución', `<div class="timeline">${[['1', 'día 1'], ['7', 'día 7'], ['30', 'día 30']].map(([k, l]) => `<div><h3>${huecoIn(l)}</h3>${hueco('foto del ' + l, '3/4')}</div>`).join('')}</div>`, '', 'tener fotos de evolución')}
${p.opinion_barbero
  ? sec('opinion', 'Opinión del barbero', `<blockquote class="pdp-opinion" style="max-width:780px;margin-inline:auto;display:grid;gap:1rem;line-height:1.6">${p.opinion_barbero.map((x) => `<p>${esc(x)}</p>`).join('')}<footer><strong>Equipo de Mónaco Barbershop</strong></footer></blockquote>`, 'sec-alt')
  : sec('opinion', 'Opinión del barbero', `<div class="split">${hueco('foto del barbero', '3/4')}${hueco('opinión del barbero', '16/9')}</div>`, 'sec-alt', 'tener la opinión del barbero')}
${sec('comparativa', 'Comparativa', `<div class="compare">${hueco('comparativa: criterios', '4/3')}${hueco('comparativa: Mónaco', '4/3')}${hueco('comparativa: otros', '4/3')}</div>`, '', 'tener la comparativa validada')}
${p.ingredientes_destacados
  ? sec('ingredientes-destacados', 'Ingredientes destacados', `<div class="grid3">${p.ingredientes_destacados.map((x) => `<div class="ing-card"><h3>${esc(x.nombre)}</h3><p>${esc(x.beneficio)}</p></div>`).join('')}</div>`, 'sec-alt')
  : sec('ingredientes-destacados', 'Ingredientes destacados', `<div class="grid3">${[1, 2, 3].map((i) => hueco('ingrediente destacado ' + i, '1/1')).join('')}</div>`, 'sec-alt', 'tener los ingredientes destacados')}
${sec('pruebas', 'Pruebas', `<div class="split">${hueco('pruebas y datos', '16/9')}${hueco('pruebas: imagen', '16/9')}</div>`, '', 'tener pruebas y datos')}
${sec('faq', 'Preguntas frecuentes', `<div class="faq" style="max-width:780px;margin-inline:auto">${faq}</div>`, 'sec-alt', hasFaq ? '' : 'tener preguntas frecuentes')}
${delBlog.length ? sec('del-blog', 'Del blog', `<ul class="blog-links">${delBlog.map((x) => `<li><a href="${x.url}">${esc(x.titulo)}</a></li>`).join('')}</ul>`) + '\n' : ''}${sec('gente-real', 'Vídeos de clientes', `<div class="grid4">${[1, 2, 3, 4].map((i) => hueco('vídeo de cliente ' + i, '9/16')).join('')}</div>`, '', 'tener los vídeos de clientes')}
<!-- Oculta hasta tener logos de prensa: quitar "hidden" para mostrarla -->
<section class="on-green" aria-label="Prensa" hidden><div class="wrap"><div class="logos">${[1, 2, 3, 4, 5].map((i) => hueco('logo de prensa ' + i, '3/1')).join('')}</div></div></section>
${sec('resenas', 'Reseñas', `<div class="reviews-box">${hueco('valoración media y resumen', '16/4')}${hueco('reseñas de clientes', '16/6')}</div>`, '', 'tener reseñas de clientes')}

<div class="sticky-add" aria-label="Añadir al carrito">
  <span class="s-name"><span class="s-nm">${txt(p.nombre)}</span><span class="s-price" data-price-for="${p.id}">${precioHtml(p)}</span></span>
  <button type="button" class="btn" data-add="${p.id}" data-add-label="short" disabled>${p.precio != null ? 'Añadir' : 'Precio próximamente'}</button>
</div>`;

  return page({
    title: `${p.nombre} ${p.marca} | Tienda Mónaco Barbershop`,
    description: metaDescripcion(p),
    path: productUrl(p),
    bodyClass: 'pdp-page',
    bodyAttrs: `data-product-id="${p.id}"`,
    productos, main, jsonld: ld,
    // La textura de fondo de la foto principal es el LCP de la ficha en móvil y solo se descubre al leer el CSS.
    preloadImg: p.textura && hasImg ? `/assets/tienda/texturas/${p.textura}.webp` : null,
  });
}

// Meta description de la ficha (20-nov, aviso de Bing: descripciones cortas). Resumen + precio + cómo conseguirlo.
function metaDescripcion(p) {
  if (!p.resumen) return p.resumen;
  const base = p.resumen.trim().replace(/\.$/, '') + '.';
  const precio = p.precio != null ? ` ${eurEs(p.precio)} €.` : '';
  const entrega = p.solo_recogida ? ' Recógelo gratis en la barbería, en Vigo.' : ' Recogida gratis en la barbería, en Vigo, o envío a península y Baleares.';
  return base + precio + entrega;
}
