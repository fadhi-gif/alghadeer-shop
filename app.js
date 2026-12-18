// موقع الغدير للموبايل: يقرأ products.json (بدون سلة ولا دفع) — الطلب بالواتساب
(() => {
  'use strict';
  const WA = '9647767804738';
  const cfg = window.SITE_CFG || {};
  const LOGO = cfg.logo || null;
  const $ = s => document.querySelector(s);
  const el = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) { if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } for (const k of kids.flat()) if (k != null) e.append(k); return e; };

  // عداد GoatCounter (بدون كوكيز وبدون بيانات زبائن)
  if (cfg.gc && /^[a-z0-9-]+$/.test(cfg.gc)) { const s = document.createElement('script'); s.async = true; s.src = 'https://gc.zgo.at/count.js'; s.setAttribute('data-goatcounter', `https://${cfg.gc}.goatcounter.com/count`); document.head.append(s); }

  // الشعار الأصلي كما هو
  for (const box of [$('#logoBox'), $('#heroLogo')]) box.append(LOGO ? el('img', { src: LOGO, alt: 'شعار الغدير للموبايل' }) : el('span', { class: 'ph' }, 'غ'));

  // اليوم بتوقيت بغداد (UTC+3 بدون توقيت صيفي)
  const bgDay = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const offerOn = p => p.offer_price > 0 && p.offer_price < p.price && p.offer_start && p.offer_end && p.offer_start <= bgDay() && bgDay() <= p.offer_end;
  const fmt = n => Number(n).toLocaleString('en-US');
  const priceOf = p => (offerOn(p) ? p.offer_price : p.price);
  const waLink = p => `https://wa.me/${WA}?text=${encodeURIComponent(`السلام عليكم، أريد: ${p.name} - السعر: ${fmt(priceOf(p))} د.ع (من الموقع)`)}`;
  const norm = s => String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ]/g, '').replace(/ـ/g, '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s+/g, ' ').trim();
  const dShort = d => { const [, m, dd] = d.split('-'); return `${Number(dd)}/${Number(m)}`; };

  let ALL = [], cat = '*', sort = '';
  const ORDER = ['موبايلات جديدة', 'موبايلات', 'هواتف', 'اجهزة', 'أجهزة', 'إكسسوارات', 'اكسسوارات', 'إكسسوار'];
  const catRank = c => { const i = ORDER.indexOf(c); return i < 0 ? 99 : i; };

  const ic = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use'); s.setAttribute('class', 'ic'); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#i-' + n); s.append(u); return s; };
  const CAT_ICONS = [[/سماع|ايربود/, 'headset'], [/باور|بطاري/, 'battery'], [/شاح|شواحن/, 'plug'], [/كيبل|كابل|سلك/, 'cable'], [/ساع/, 'watch'], [/كفر|غلاف|حافظ/, 'case'], [/ستاند|حامل|حوامل/, 'stand'], [/لعب|العاب/, 'game'], [/موبايل|هاتف|هواتف|جهاز|اجهز/, 'phone'], [/اكسسوار/, 'bag']];
  const catIcon = c => (c === '*' ? 'grid' : c === 'offers' ? 'tag' : (CAT_ICONS.find(([re]) => re.test(norm(c))) || [0, 'box'])[1]);
  const cutOf = p => Math.round((1 - p.offer_price / p.price) * 100);

  // صور المنتج بالترتيب: من images، وإذا ماكو يرجع لـ image
  const imagesOf = p => { const l = (Array.isArray(p.images) ? p.images : []).filter(Boolean); return l.length ? l : [p.image].filter(Boolean); };
  // صورة المنتج زر يفتح العارض. بدون صورة (أو صورة ما تحمّلت): شعار المحل وما يفتح شي
  const picFor = p => {
    const lg = () => el('div', { class: 'pic' }, LOGO ? el('img', { src: LOGO, alt: 'شعار الغدير للموبايل', loading: 'lazy' }) : null);
    const list = imagesOf(p); if (!list.length) return lg();
    const i = el('img', { alt: p.name, loading: 'lazy', decoding: 'async', src: list[0] });
    const b = el('button', { class: 'pic', type: 'button', 'aria-label': 'تكبير صورة ' + p.name, onclick: () => openViewer(list, p.name) }, i, list.length > 1 ? el('span', { class: 'many' }, ic('cam'), list.length) : null);
    i.addEventListener('error', () => b.replaceWith(lg()), { once: true });
    return b;
  };
  const orderBtn = p => el('a', { class: 'btn wa', href: waLink(p), target: '_blank', rel: 'noopener', onclick: () => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: 'wa-' + p.id, title: p.name, event: true }); } catch (e) { } } }, ic('wa'), 'اطلب بالواتساب');
  const stock = p => el('span', { class: 'badge ' + (p.available ? 'ok' : 'no') }, p.available ? 'متوفر' : 'غير متوفر');
  const cut = p => el('span', { class: 'cut' }, cutOf(p) > 0 ? `خصم ${cutOf(p)}%` : 'عرض');
  const priceRow = p => el('div', { class: 'price' }, el('span', { class: 'now' }, fmt(priceOf(p)), ' ', el('small', {}, 'د.ع')), offerOn(p) ? el('del', { class: 'old' }, fmt(p.price)) : null);
  const until = p => (offerOn(p) ? el('span', { class: 'until' }, `العرض لغاية ${dShort(p.offer_end)}`) : null);
  const moreBtn = (p, cls) => el('button', { class: 'btn ' + cls, type: 'button', 'aria-label': 'تفاصيل ' + p.name, onclick: () => openDetails(p) }, 'التفاصيل');
  const card = p => el('article', { class: 'card' + (p.available ? '' : ' off') },
    picFor(p),
    el('div', { class: 'tags' }, stock(p), offerOn(p) ? cut(p) : null),
    el('div', { class: 'body' }, el('span', { class: 'cat' }, p.category), el('h3', { class: 'name' }, p.name), priceRow(p), until(p), moreBtn(p, 'line'), orderBtn(p)));
  const slide = p => el('article', { class: 'slide' }, picFor(p), el('div', { class: 'info' }, cut(p), el('h3', {}, p.name), priceRow(p), until(p), moreBtn(p, 'gold')));

  // ---- النوافذ: زر الرجوع بالموبايل وEsc وزر الإغلاق كلها تسكّر آخر نافذة مفتوحة ----
  const layers = []; let closing = 0;
  const syncLayers = depth => { clearTimeout(closing); closing = 0; while (layers.length > depth) { const d = layers.pop(); if (d.open) d.close(); } document.documentElement.classList.toggle('lock', layers.length > 0); };
  const openLayer = d => { if (closing || layers.includes(d)) return false; layers.push(d); history.pushState({ ly: layers.length }, ''); document.documentElement.classList.add('lock'); d.showModal(); return true; };
  const closeLayer = () => { if (closing || !layers.length) return; const n = layers.length - 1; closing = setTimeout(() => syncLayers(n), 500); history.back(); };
  history.replaceState(null, '');
  window.addEventListener('popstate', e => syncLayers((e.state && e.state.ly) || 0));
  for (const d of document.querySelectorAll('dialog')) {
    d.addEventListener('cancel', e => { e.preventDefault(); closeLayer(); });
    d.addEventListener('close', () => { if (layers[layers.length - 1] === d) closeLayer(); });
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) closeLayer(); });
  }
  function openDetails(p) {
    if (closing) return;
    $('#detBody').replaceChildren(picFor(p), el('div', { class: 'info' }, el('span', { class: 'cat' }, p.category), el('h2', {}, p.name), el('div', { class: 'acts' }, stock(p), offerOn(p) ? cut(p) : null), priceRow(p), until(p), orderBtn(p)));
    if (openLayer($('#details'))) $('#detBody').scrollTop = 0;
  }

  // ---- عارض الصور: إصبعين للتكبير، سحب، ضغطتين، وتنقل إذا أكثر من صورة ----
  const stage = $('#stage'), track = $('#track');
  let imgs = [], at = 0, Z = { s: 1, x: 0, y: 0 }, swipe = 0;
  const pts = new Map(); let g = null, tap = null, moved = false, multi = false;
  const curImg = () => track.children[at] && track.children[at].firstChild;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const paint = anim => {
    stage.classList.toggle('anim', !!anim); stage.classList.toggle('z', Z.s > 1);
    const i = curImg(); if (!i) return;
    const W = stage.clientWidth, H = stage.clientHeight, k = i.naturalWidth ? Math.min(W / i.naturalWidth, H / i.naturalHeight) : 0;
    const mx = Math.max(0, (i.naturalWidth * k * Z.s - W) / 2), my = Math.max(0, (i.naturalHeight * k * Z.s - H) / 2);
    Z.x = clamp(Z.x, -mx, mx); Z.y = clamp(Z.y, -my, my);
    i.style.transform = `translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;
    track.style.transform = `translateX(calc(${at * 100}% + ${swipe}px))`; // عربي: الصورة التالية على اليسار
  };
  const zoomAt = (c, s2, anim) => { s2 = clamp(s2, 1, 5); const k = s2 / Z.s; Z = { s: s2, x: c.x - (c.x - Z.x) * k, y: c.y - (c.y - Z.y) * k }; paint(anim); };
  const goTo = (n, anim = true) => {
    n = clamp(n, 0, imgs.length - 1); swipe = 0;
    if (n !== at) { if (curImg()) curImg().style.transform = ''; at = n; Z = { s: 1, x: 0, y: 0 }; }
    $('#vNum').textContent = `${at + 1} / ${imgs.length}`; $('#vDots').replaceChildren(...imgs.map((_, i) => el('i', { class: i === at ? 'on' : '' }))); $('#vNext').disabled = at === imgs.length - 1; $('#vPrev').disabled = at === 0;
    paint(anim);
  };
  function openViewer(list, name) {
    if (!openLayer($('#viewer'))) return;
    pts.clear(); tap = null; showImages(list, name);
  }
  function showImages(list, name) {
    imgs = list; at = 0; Z = { s: 1, x: 0, y: 0 };
    track.replaceChildren(...imgs.map((src, i) => { const d = el('div', { class: 'vs' }, el('img', { src, alt: imgs.length > 1 ? `${name} (${i + 1})` : name, draggable: 'false', onerror: () => { if (imgs === list && list.length > 1) showImages(list.filter(x => x !== src), name); } })); d.style.left = -i * 100 + '%'; return d; }));
    for (const s of ['#vNext', '#vPrev', '#vCount']) $(s).hidden = imgs.length < 2;
    goTo(0, false);
  }
  // مركز الأصابع (نسبة لوسط الشاشة) والمسافة بينها
  const grab = () => { const a = [...pts.values()], r = stage.getBoundingClientRect(), n = a.length; return { n, x: a.reduce((t, p) => t + p.x, 0) / n - r.left - r.width / 2, y: a.reduce((t, p) => t + p.y, 0) / n - r.top - r.height / 2, d: n > 1 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1 : 0 }; };
  const anchor = () => { g = { ...grab(), z: { ...Z } }; };
  stage.addEventListener('pointerdown', e => {
    if (e.button) return; if (!pts.size) { moved = false; multi = false; }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size > 1) { multi = true; swipe = 0; }
    try { stage.setPointerCapture(e.pointerId); } catch (_) { }
    anchor();
  });
  stage.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const c = grab(), dx = c.x - g.x, dy = c.y - g.y; if (Math.hypot(dx, dy) > 8) moved = true;
    if (c.n > 1) { const s = clamp(g.z.s * c.d / g.d, 1, 5), k = s / g.z.s; Z = { s, x: c.x - (g.x - g.z.x) * k, y: c.y - (g.y - g.z.y) * k }; }
    else if (Z.s > 1) { Z.x = g.z.x + dx; Z.y = g.z.y + dy; }
    else if (imgs.length > 1 && !multi && moved) swipe = (dx < 0 && at === 0) || (dx > 0 && at === imgs.length - 1) ? dx * .3 : dx;
    paint(false);
  });
  const lift = e => {
    if (!pts.has(e.pointerId)) return; const c = grab(); pts.delete(e.pointerId);
    if (pts.size) return anchor();
    if (swipe) { const far = Math.abs(swipe) > stage.clientWidth * .15; tap = null; return goTo(far && e.type === 'pointerup' ? at + Math.sign(swipe) : at); }
    if (moved || multi || e.type !== 'pointerup') { tap = null; return; }
    const now = performance.now();
    if (tap && now - tap.t < 320 && Math.hypot(c.x - tap.x, c.y - tap.y) < 40) { tap = null; zoomAt(c, Z.s > 1 ? 1 : 2.5, true); } else tap = { t: now, x: c.x, y: c.y };
  };
  stage.addEventListener('pointerup', lift); stage.addEventListener('pointercancel', lift);
  stage.addEventListener('wheel', e => { e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt({ x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }, Z.s * Math.exp(-e.deltaY * .002)); }, { passive: false });
  $('#vNext').addEventListener('click', () => goTo(at + 1)); $('#vPrev').addEventListener('click', () => goTo(at - 1));
  $('#viewer').addEventListener('keydown', e => { if (e.key === 'ArrowLeft') goTo(at + 1); else if (e.key === 'ArrowRight') goTo(at - 1); else if (e.key === '+' || e.key === '=') zoomAt({ x: 0, y: 0 }, Z.s * 1.5, true); else if (e.key === '-') zoomAt({ x: 0, y: 0 }, Z.s / 1.5, true); });
  window.addEventListener('resize', () => { if ($('#viewer').open) paint(false); });

  // ---- الصفحة ----
  const byCat = (a, b) => catRank(a) - catRank(b) || a.localeCompare(b, 'ar');
  const pick = c => { cat = c; render(); $('#products').scrollIntoView(); };
  const fill = (sec, box, nodes) => { $(sec).hidden = !nodes.length; $(box).replaceChildren(...nodes); };

  // أقسام الواجهة (العروض تختفي وحدها بعد تاريخ النهاية)
  function renderHome() {
    const offers = ALL.filter(offerOn);
    const cats = [...new Set(ALL.map(p => p.category))].sort(byCat);
    if (cat !== '*' && (cat === 'offers' ? !offers.length : !cats.includes(cat))) cat = '*';
    fill('#offersSec', '#offers', offers.slice().sort((a, b) => (b.available - a.available) || cutOf(b) - cutOf(a)).slice(0, 6).map(slide)); // أكبر 6 خصومات
    $('#allOffers').textContent = `كل العروض (${offers.length})`;
    fill('#newSec', '#newest', ALL.filter(p => p.available).sort((a, b) => b.id - a.id).slice(0, 8).map(card)); // رقم المنتج الأكبر = الأحدث إضافة
    fill('#picksSec', '#picks', offers.slice().sort((a, b) => b.available - a.available).map(card));
    fill('#catsSec', '#tiles', cats.map(c => el('button', { class: 'tile', type: 'button', onclick: () => pick(c) }, ic(catIcon(c)), el('span', {}, c))));
    $('#cats').replaceChildren(...[['*', 'الكل'], ...(offers.length ? [['offers', 'العروض']] : []), ...cats.map(c => [c, c])].map(([k, l]) => el('button', { class: 'chip', type: 'button', 'data-k': k, onclick: () => pick(k) }, ic(catIcon(k)), l)));
  }

  function render() {
    const q = norm($('#q').value), words = q.split(' ').filter(Boolean);
    document.body.classList.toggle('searching', !!q);
    const box = $('#cats');
    for (const b of box.children) { const on = b.dataset.k === cat; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (on) { const r = b.getBoundingClientRect(), R = box.getBoundingClientRect(); box.scrollLeft += r.left + r.width / 2 - R.left - R.width / 2; } }
    let rows = cat === 'offers' ? ALL.filter(offerOn) : cat === '*' ? ALL : ALL.filter(p => p.category === cat);
    if (q) rows = rows.filter(p => { const h = norm(p.name + ' ' + p.category); return words.every(w => h.includes(w)) || norm(p.name).replace(/ /g, '').includes(q.replace(/ /g, '')); });
    rows = rows.slice().sort((a, b) => (b.available - a.available) || (sort === 'asc' ? priceOf(a) - priceOf(b) : sort === 'desc' ? priceOf(b) - priceOf(a) : 0) || byCat(a.category, b.category) || a.name.localeCompare(b.name, 'ar'));
    $('#listTitle').textContent = q ? `نتائج البحث (${rows.length})` : cat === '*' ? 'كل المنتجات' : cat === 'offers' ? 'العروض' : cat;
    $('#list').replaceChildren(...rows.map(card));
    $('#empty').hidden = rows.length > 0;
  }

  const setHH = () => document.documentElement.style.setProperty('--hh', $('#top').offsetHeight + 'px');
  setHH(); window.addEventListener('resize', setHH);
  let t = null;
  $('#q').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { if (!ALL.length) return; render(); window.scrollTo({ top: 0, behavior: 'instant' }); }, 150); });
  $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
  $('#sort').addEventListener('change', e => { sort = e.target.value; render(); });
  $('#allOffers').addEventListener('click', () => pick('offers'));
  $('#resetAll').addEventListener('click', () => { $('#q').value = ''; pick('*'); });
  const offerKey = () => ALL.filter(offerOn).map(p => p.id).join();
  fetch('products.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { ALL = Array.isArray(d.products) ? d.products : []; $('#loading').hidden = true; render._k = offerKey(); sort = $('#sort').value; renderHome(); render(); })
    .catch(() => { $('#loading').textContent = 'تعذّر تحميل المنتجات. حدّث الصفحة أو راسلنا بالواتساب.'; });
  // إذا الصفحة بقت مفتوحة: نعيد الفحص كل دقيقة حتى العرض المنتهي يختفي
  setInterval(() => { if (ALL.length) { const k = offerKey(); if (k !== render._k) { render._k = k; renderHome(); render(); } } }, 60000);
})();
