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
  const logoBox = $('#logoBox');
  if (LOGO) logoBox.append(el('img', { src: LOGO, alt: 'شعار الغدير للموبايل' })); else logoBox.append(el('span', { class: 'ph' }, 'غ'));

  // اليوم بتوقيت بغداد (UTC+3 بدون توقيت صيفي)
  const bgDay = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const offerOn = p => p.offer_price > 0 && p.offer_price < p.price && p.offer_start && p.offer_end && p.offer_start <= bgDay() && bgDay() <= p.offer_end;
  const fmt = n => Number(n).toLocaleString('en-US');
  const priceOf = p => (offerOn(p) ? p.offer_price : p.price);
  const waLink = p => `https://wa.me/${WA}?text=${encodeURIComponent(`السلام عليكم، أريد: ${p.name} - السعر: ${fmt(priceOf(p))} د.ع (من الموقع)`)}`;
  const norm = s => String(s || '').toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[ً-ْ]/g, '').replace(/\s+/g, ' ').trim();
  const dShort = d => { const [, m, dd] = d.split('-'); return `${Number(dd)}/${Number(m)}`; };

  let ALL = [], cat = '*';
  const ORDER = ['موبايلات جديدة', 'موبايلات', 'هواتف', 'اجهزة', 'أجهزة', 'إكسسوارات', 'اكسسوارات', 'إكسسوار'];
  const catRank = c => { const i = ORDER.indexOf(c); return i < 0 ? 99 : i; };

  const imgFor = p => {
    const lg = () => (LOGO ? el('img', { src: LOGO, alt: '', class: 'lg', loading: 'lazy' }) : el('span', { class: 'ph' }));
    if (!p.image) return lg();
    const i = el('img', { src: p.image, alt: p.name, loading: 'lazy', decoding: 'async' });
    i.addEventListener('error', () => i.replaceWith(lg()), { once: true });
    return i;
  };
  const card = p => {
    const on = offerOn(p);
    const a = el('a', { class: 'btn-wa', href: waLink(p), target: '_blank', rel: 'noopener', onclick: () => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: 'wa-' + p.id, title: p.name, event: true }); } catch (e) { } } }, '💬 اطلب بالواتساب');
    return el('article', { class: 'card' + (p.available ? '' : ' off') },
      el('div', { class: 'pic' }, imgFor(p)),
      el('span', { class: 'badge ' + (p.available ? 'ok' : 'no') }, p.available ? 'متوفر' : 'غير متوفر'),
      on ? el('span', { class: 'badge sale' }, 'عرض') : null,
      el('div', { class: 'body' },
        el('span', { class: 'cat' }, p.category),
        el('h3', { class: 'name' }, p.name),
        el('div', { class: 'price' }, el('span', { class: 'now' }, fmt(priceOf(p)), ' ', el('small', {}, 'د.ع')), on ? el('span', { class: 'old' }, fmt(p.price)) : null),
        on ? el('span', { class: 'until' }, `العرض لغاية ${dShort(p.offer_end)}`) : null,
        a));
  };

  function render() {
    const q = norm($('#q').value);
    // العروض (تختفي وحدها بعد تاريخ النهاية)
    const offers = ALL.filter(offerOn);
    $('#offersSec').hidden = !offers.length || !!q || cat !== '*';
    $('#offers').replaceChildren(...offers.map(card));
    // الأقسام
    const cats = [...new Set(ALL.map(p => p.category))].sort((a, b) => catRank(a) - catRank(b) || a.localeCompare(b, 'ar'));
    if (cat !== '*' && cat !== 'offers' && !cats.includes(cat)) cat = '*';
    $('#cats').replaceChildren(...[['*', 'الكل'], ...(offers.length ? [['offers', '🔥 العروض']] : []), ...cats.map(c => [c, c])].map(([k, l]) => el('button', { class: 'chip' + (k === cat ? ' on' : ''), type: 'button', onclick: () => { cat = k; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } }, l)));
    let rows = cat === 'offers' ? offers : cat === '*' ? ALL : ALL.filter(p => p.category === cat);
    if (q) rows = rows.filter(p => norm(p.name + ' ' + p.category).includes(q));
    rows = rows.slice().sort((a, b) => (b.available - a.available) || catRank(a.category) - catRank(b.category) || a.category.localeCompare(b.category, 'ar') || a.name.localeCompare(b.name, 'ar'));
    $('#listTitle').firstChild.textContent = q ? `نتائج البحث (${rows.length})` : cat === '*' ? 'كل المنتجات' : cat === 'offers' ? 'العروض' : cat;
    $('#list').replaceChildren(...rows.map(card));
    $('#empty').hidden = rows.length > 0;
  }

  let t = null; $('#q').addEventListener('input', () => { clearTimeout(t); t = setTimeout(render, 150); });
  fetch('products.json', { cache: 'no-cache' }).then(r => r.json()).then(d => { ALL = Array.isArray(d.products) ? d.products : []; $('#loading').hidden = true; render(); })
    .catch(() => { $('#loading').textContent = 'تعذّر تحميل المنتجات. حدّث الصفحة أو راسلنا بالواتساب.'; });
  // إذا الصفحة بقت مفتوحة: نعيد الفحص كل دقيقة حتى العرض المنتهي يختفي
  setInterval(() => { if (ALL.length) { const k = ALL.filter(offerOn).length; if (k !== render._k) { render._k = k; render(); } } }, 60000);
})();
