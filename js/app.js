'use strict';

/* All content comes from data/catalog.json. Edit that file, not this one. */

const $ = (selector) => document.querySelector(selector);
const state = { category: 'all', query: '' };
let catalog;
let openedHere = false; // true when the detail view was opened by a tap on this page

/* ---------- helpers ---------- */

// el('a', { class: 'btn', href: '#' }, 'Text', childNode) – text is always escaped
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter((c) => c !== undefined && c !== null && c !== false)
    .map((c) => (typeof c === 'string' ? keepUnits(c) : c)));
  return node;
}

// Keeps a number and its unit on one line ("35 m", "-20 °C")
const keepUnits = (text) => text.replace(/(\d) (?=(?:°C|kg|g|km|m|m\/s|min)(?![\w/]))/g, '$1\u00a0');

// Case- and accent-insensitive, so "istanbul" finds "İSTANBUL"
const normalize = (text) => String(text).toLowerCase().normalize('NFD')
  .replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');

const digits = (phone) => phone.replace(/\D/g, '');
const webUrl = (url) => (/^https?:\/\//.test(url) ? url : `https://${url}`);
const external = { target: '_blank', rel: 'noopener' };
const featuresOf = (product) => (product.features || [])
  .map((id) => catalog.features.find((f) => f.id === id)).filter(Boolean);

function photo(image, { small = false, eager = false } = {}) {
  return el('img', {
    src: small && image.thumb ? image.thumb : image.src,
    alt: image.alt || '',
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
    style: image.focus ? `object-position:${image.focus}` : undefined,
  });
}

/* ---------- page sections ---------- */

function renderHero() {
  const { hero, pdf } = catalog;
  const product = catalog.products.find((p) => p.id === hero.productId);
  $('#hero').replaceChildren(
    el('div', { class: 'hero-text' },
      el('h1', {}, hero.title),
      el('p', {}, hero.text),
      el('div', { class: 'actions' },
        product && el('a', { class: 'btn', href: `#product-${product.id}`, onclick: markOpened }, `View ${product.name}`),
        el('a', { class: 'btn btn-line', href: pdf, download: 'FLYZONE-catalog.pdf' }, 'Download PDF catalog'))),
    el('div', { class: 'hero-photo' }, photo(hero.image, { eager: true })));
}

function renderChips() {
  const all = [{ id: 'all', name: 'All' }, ...catalog.categories];
  $('#chips').replaceChildren(...all.map((c) => el('button', {
    type: 'button',
    class: 'chip',
    'aria-pressed': String(c.id === state.category),
    onclick: () => { state.category = c.id; renderChips(); renderResults(); },
  }, c.name)));
}

function matches(item, text) {
  if (state.category !== 'all' && item.category !== state.category) return false;
  const haystack = normalize(text);
  return normalize(state.query).split(/\s+/).every((word) => haystack.includes(word));
}

function productCard(product) {
  const highlights = (product.specs || []).filter((s) => s.highlight);
  return el('article', { class: 'product' },
    product.images?.[0] && el('div', { class: 'product-photo' }, photo(product.images[0])),
    el('div', { class: 'product-body' },
      el('h3', {}, el('a', { href: `#product-${product.id}`, onclick: markOpened }, product.name)),
      el('p', {}, product.summary),
      el('dl', { class: 'facts' }, highlights.map((s) =>
        el('div', {}, el('dt', {}, s.label), el('dd', {}, s.value)))),
      el('span', { class: 'btn', 'aria-hidden': 'true' }, 'Full specifications')));
}

function featureCard(feature) {
  return el('li', { class: 'feature' },
    feature.icon && el('img', { src: feature.icon, alt: '', width: 256, height: 256, loading: 'lazy', decoding: 'async' }),
    el('div', {},
      el('h4', {}, feature.name),
      el('p', {}, feature.text),
      feature.note && el('p', { class: 'note' }, feature.note)));
}

// Feature cards grouped under their category heading
function featureGroups(features) {
  return catalog.categories.map((c) => {
    const items = features.filter((f) => f.category === c.id);
    return items.length && el('section', { class: 'group' },
      el('h3', {}, c.name),
      c.text && el('p', { class: 'group-text' }, c.text),
      el('ul', { class: 'features' }, items.map(featureCard)));
  }).filter(Boolean);
}

function renderResults() {
  const products = catalog.products.filter((p) => matches(p, [
    p.name, p.description, ...(p.applications || []), ...(p.advantages || []),
    ...(p.specs || []).flatMap((s) => [s.label, s.value]),
  ].join(' ')));
  const features = catalog.features.filter((f) => matches(f, `${f.name} ${f.text}`));
  const total = products.length + features.length;

  $('#count').textContent = `${total} ${total === 1 ? 'result' : 'results'}`;
  if (!total) {
    $('#results').replaceChildren(el('div', { class: 'empty' },
      el('p', {}, 'Nothing in the catalog matches this search.'),
      el('button', {
        type: 'button', class: 'btn btn-line',
        onclick: () => { state.category = 'all'; state.query = ''; $('#search').value = ''; renderChips(); renderResults(); },
      }, 'Show everything')));
    return;
  }
  $('#results').replaceChildren(
    ...(products.length ? [el('div', { class: 'products' }, products.map(productCard))] : []),
    ...featureGroups(features));
}

function renderAbout() {
  const { company } = catalog;
  $('#about').replaceChildren(el('div', { class: 'wrap' },
    el('h2', { id: 'about-title' }, 'About us'),
    el('p', {}, company.about)));
}

function renderContact() {
  const { contact, social, name, country } = catalog.company;
  const row = (label, text, href, attrs = {}) => text && el('li', {},
    el('a', { href, ...attrs }, el('span', {}, label), el('strong', {}, text)));
  $('#contact').replaceChildren(
    el('h2', { id: 'contact-title' }, 'Contact us'),
    el('p', { class: 'place' }, [name, country].filter(Boolean).join(', ')),
    el('ul', { class: 'contacts' },
      row('Phone', contact.phone, `tel:+${digits(contact.phone || '')}`),
      row('WhatsApp', contact.whatsapp, `https://wa.me/${digits(contact.whatsapp || '')}`, external),
      row('Email', contact.email, `mailto:${contact.email}`),
      row('Website', contact.website, webUrl(contact.website || ''), external),
      row('Address', contact.address, `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address || '')}`, external)),
    el('ul', { class: 'social', 'aria-label': 'Social media' }, (social || []).map((s) =>
      el('li', {}, el('a', { href: s.url, ...external }, s.name)))));
}

function renderFooter() {
  const { company, pdf } = catalog;
  $('#foot').replaceChildren(
    el('img', { src: company.logo, alt: `${company.name}, ${company.slogan}`, width: 600, height: 393, loading: 'lazy' }),
    el('a', { class: 'btn btn-line', href: pdf, download: 'FLYZONE-catalog.pdf' }, 'Download PDF catalog'));
}

/* ---------- product detail (#product-<id>, so it can be linked and shared) ---------- */

function markOpened() { openedHere = true; }

function closeDetail() {
  if (openedHere) history.back();
  else { history.replaceState(null, '', location.pathname + location.search); syncDetail(); }
}

function renderDetail(product) {
  const list = (title, items) => items?.length && el('section', {},
    el('h3', {}, title), el('ul', { class: 'tags' }, items.map((i) => el('li', {}, i))));
  const images = product.images || [];
  const gallery = el('div', { class: 'gallery', tabindex: '0', role: 'group', 'aria-label': `${product.name} photos` },
    images.map((image, i) => photo(image, { eager: i === 0 })));
  const thumbs = images.length > 1 && el('div', { class: 'thumbs' }, images.map((image, i) =>
    el('button', {
      type: 'button', 'aria-label': `Show photo ${i + 1}`,
      onclick: () => gallery.scrollTo({ left: gallery.clientWidth * i }),
    }, el('img', { src: image.thumb || image.src, alt: '', style: image.focus ? `object-position:${image.focus}` : undefined }))));

  $('#detail').replaceChildren(
    el('div', { class: 'detail-bar' },
      el('h2', { id: 'detail-title' }, product.name),
      el('button', { type: 'button', class: 'close', 'aria-label': 'Close', onclick: closeDetail }, '×')),
    el('div', { class: 'detail-body' },
      el('div', { class: 'detail-top' },
        el('div', { class: 'media' }, gallery, thumbs),
        el('div', {},
          el('p', { class: 'lead' }, product.description),
          list('Built for', product.applications),
          list('Advantages', product.advantages))),
      el('section', {},
        el('h3', {}, 'Technical specifications'),
        el('table', { class: 'specs' }, el('tbody', {}, (product.specs || []).map((s) =>
          el('tr', {}, el('th', { scope: 'row' }, s.label), el('td', {}, s.value)))))),
      featureGroups(featuresOf(product)),
      el('a', { class: 'btn', href: '#contact', onclick: () => { openedHere = false; } }, 'Contact us about this product')));
}

function syncDetail() {
  const dialog = $('#detail');
  const id = location.hash.startsWith('#product-') ? decodeURIComponent(location.hash.slice(9)) : null;
  const product = id && catalog.products.find((p) => p.id === id);
  if (product) {
    renderDetail(product);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  } else {
    const target = location.hash === '#contact' && dialog.open;
    if (dialog.open) dialog.close();
    if (target) $('#contact').scrollIntoView();
    openedHere = false;
  }
}

/* ---------- start ---------- */

async function start() {
  try {
    const response = await fetch('data/catalog.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`catalog.json: HTTP ${response.status}`);
    catalog = await response.json();
  } catch (error) {
    console.error(error);
    $('#results').replaceChildren(el('p', { class: 'empty' }, 'The catalog could not be loaded. ',
      el('a', { href: 'assets/katalog.pdf' }, 'Open the PDF catalog'), ' instead.'));
    return;
  }
  document.querySelectorAll('[data-company="name"]').forEach((n) => { n.textContent = catalog.company.name; });
  renderHero();
  renderChips();
  renderResults();
  renderAbout();
  renderContact();
  renderFooter();

  $('#search').addEventListener('input', (e) => { state.query = e.target.value.trim(); renderResults(); });
  $('#tools').addEventListener('submit', (e) => { e.preventDefault(); $('#search').blur(); });
  const dialog = $('#detail');
  dialog.addEventListener('cancel', (e) => { e.preventDefault(); closeDetail(); });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDetail(); });
  window.addEventListener('hashchange', syncDetail);
  syncDetail();
}

start();
