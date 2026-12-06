import { C } from '../data/content.js';
const $ = (s) => document.querySelector(s);
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

// Partner link (fastfindlabel.com/?ref=name): remember it for 30 days so the partner gets credit.
const REF_DAYS = 30;
const ref = (() => {
  const fresh = (new URLSearchParams(location.search).get('ref') || '').trim().toLowerCase();
  try {
    if (/^[a-z0-9][a-z0-9-]{1,29}$/.test(fresh)) { localStorage.setItem('ffl_ref', JSON.stringify({ c: fresh, t: Date.now() })); return fresh; }
    const s = JSON.parse(localStorage.getItem('ffl_ref') || 'null');
    if (s && Date.now() - s.t < REF_DAYS * 864e5) return s.c;
  } catch { /* storage blocked */ }
  return /^[a-z0-9][a-z0-9-]{1,29}$/.test(fresh) ? fresh : '';
})();


// Shared checkout helpers (phone labels and pillbox labels)
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
  .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok || j.ok === false) { const e = new Error(j.error || C.form.payError); e.retry = j.retry; throw e; } return j; });
const loadSdk = (id) => new Promise((ok, no) => {
  if (window.paypal) return ok();
  const s = document.createElement('script');
  s.src = `https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(id)}&currency=USD&intent=capture`;
  s.onload = ok; s.onerror = no; document.head.append(s);
});
const shopStatus = () => fetch('/api/status', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ open: false }));
// Run PayPal checkout for a form. body() returns what the server needs; onPaid(order) shows the thank-you.
const checkout = (form, btn, ppSel, body, say, onPaid) => {
  btn.hidden = true;
  return (s) => loadSdk(s.clientId).then(() => paypal.Buttons({
    onClick: (_, a) => (form.reportValidity() ? a.resolve() : a.reject()),
    createOrder: () => post('/api/orders/create', body()).then((j) => j.id).catch((e) => { say(e.message); throw e; }),
    onApprove: (d, a) => post('/api/orders/capture', { orderID: d.orderID })
      .catch((e) => (e instanceof TypeError ? new Promise((r) => setTimeout(r, 2000)).then(() => post('/api/orders/capture', { orderID: d.orderID })) : Promise.reject(e)))
      .then((j) => onPaid(j.order))
      .catch((e) => { if (e.retry) return a.restart(); say(e.message); }),
    onCancel: () => say(C.form.cancelled),
    onError: () => say(C.form.payError)
  }).render(ppSel)).catch(() => { btn.hidden = false; say(C.form.payError); });
};
const sayIn = (el) => (t) => { el.textContent = t; el.hidden = false; el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); };

// Order form
const f = $('#of');
if (f) {
  const tn = $('#tn'), tot = $('#tot'), done = $('#done'), btn = f.querySelector('button[type=submit]'), pp = $('#pp');
  const fmt = (v) => { let d = v.replace(/\D/g, ''); if (d.length > 10 && d[0] === '1') d = d.slice(1); d = d.slice(0, 10); return d.length > 6 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : d.length > 3 ? `(${d.slice(0, 3)}) ${d.slice(3)}` : d; };
  const pk = () => C.price[+f.pack.value];
  let fac = false;
  const ship = () => (fac || pk().free ? 0 : C.shipping);
  const total = () => pk().p + ship();
  const upd = () => { tot.textContent = fac ? `$${total()} (${C.facility.noShip})` : pk().free ? `$${total()} (${C.freeShip})` : `$${pk().p} + $${C.shipping} shipping = $${total()}`; };
  // Care facility mode: no shipping charge, facility name required.
  const facBtn = $('#facToggle');
  if (facBtn) facBtn.addEventListener('click', () => {
    fac = !fac;
    $('#facFlag').value = fac ? '1' : '';
    $('#facNote').hidden = !fac; $('#facNameWrap').hidden = !fac; $('#facName').required = fac;
    $('#aptLabel').textContent = fac ? C.facility.apt : C.form.apt;
    facBtn.textContent = fac ? C.facility.back : C.facility.link;
    facBtn.setAttribute('aria-pressed', String(fac));
    for (const s of f.querySelectorAll('.opt span[data-q]')) s.textContent = fac ? `${s.dataset.q} labels $${s.dataset.p} (${C.facility.noShip})` : s.dataset.free ? `${s.dataset.q} labels $${s.dataset.p} ${C.freeShip}` : `${s.dataset.q} labels $${s.dataset.p} + $${C.shipping} shipping`;
    upd();
    if (fac) $('#facName').focus();
  });
  const data = () => ({ ...Object.fromEntries(new FormData(f)), ref });
  const say = (t) => { done.textContent = t; done.hidden = false; done.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); };
  tn.addEventListener('input', () => { tn.value = fmt(tn.value); });
  f.addEventListener('change', upd); upd();
  const paused = $('#paused');
  // Ask the server whether the shop is open (Bob's switch in /admin) and which PayPal ID to use.
  let shop = { open: false, clientId: '' };
  const status = shopStatus().then((s) => { shop = s; if (paused) paused.hidden = !!s.open; return s; });


  // The server sets the price and checks the payment; the browser only collects the form.
  const pay = () => {
    btn.hidden = true;
    loadSdk(shop.clientId).then(() => paypal.Buttons({
      onClick: (_, a) => (f.reportValidity() ? a.resolve() : a.reject()),
      createOrder: () => post('/api/orders/create', data()).then((j) => j.id).catch((e) => { say(e.message); throw e; }),
      onApprove: (d, a) => post('/api/orders/capture', { orderID: d.orderID })
        .catch((e) => (e instanceof TypeError ? new Promise((r) => setTimeout(r, 2000)).then(() => post('/api/orders/capture', { orderID: d.orderID })) : Promise.reject(e)))
        .then((j) => { f.hidden = true; say(fill(C.form.thanks, { name: j.order.name, q: j.order.q, tel: j.order.tel, total: j.order.total })); })
        .catch((e) => { if (e.retry) return a.restart(); say(e.message); }),
      onCancel: () => say(C.form.cancelled),
      onError: () => { if (!done.textContent) say(C.form.payError); }
    }).render('#pp')).catch(() => { btn.hidden = false; say(C.form.payError); });
  };
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    done.hidden = true; done.textContent = '';
    const s = await status;
    if (!s.open || !s.clientId) return say(fill(C.form.notOpen, { email: C.email }));
    if (!pp.hasChildNodes()) pay();
  });
}

// Home page hook: Christmas strip, rotating lines, findable question, gift switch, tiles, sticky button.
const hero = $('.hero');
if (hero) {
  const xmas = $('#xmas');
  if (xmas && (!xmas.dataset.until || new Date() > new Date(`${xmas.dataset.until}T23:59:59`))) xmas.hidden = true;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rot = $('#rot');
  if (rot && !still) {
    const lines = JSON.parse(rot.dataset.lines || '[]'); let i = 0;
    setInterval(() => { rot.classList.add('out'); setTimeout(() => { i = (i + 1) % lines.length; rot.textContent = lines[i]; rot.classList.remove('out'); }, 350); }, 3200);
  }
  const go = () => $('#order').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  hero.querySelector('[data-ans=yes]').addEventListener('click', () => { $('#qmsg').hidden = false; setTimeout(go, 1400); });
  const giftT = $('#giftT'), q = $('#hq'), cta = $('#cta'), sticky = $('#stickyCta');
  giftT.addEventListener('change', () => {
    const g = giftT.checked;
    q.textContent = g ? q.dataset.gift : q.dataset.plain;
    cta.textContent = sticky.textContent = g ? cta.dataset.gift : cta.dataset.plain;
    $('#giftLine').hidden = !g;
  });
  const tf = hero.querySelector('[data-tilefac]');
  if (tf) tf.addEventListener('click', () => { const b = $('#facToggle'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); go(); });
  if ('IntersectionObserver' in window && sticky) {
    let heroIn = true, orderIn = false;
    const upd = () => { sticky.hidden = heroIn || orderIn; };
    new IntersectionObserver(([e]) => { heroIn = e.isIntersecting; upd(); }).observe(cta);
    new IntersectionObserver(([e]) => { orderIn = e.isIntersecting; upd(); }, { rootMargin: '0px 0px -30% 0px' }).observe($('#order'));
  }
}

// Pillbox medication labels (/pillbox/): 1 to 20 labels, 3 lines each, free shipping.
const pf = $('#pf');
if (pf) {
  const P = C.pill, list = $('#meds'), tpl = $('#medTpl'), addBtn = $('#addMed'), tot = $('#ptot'), done = $('#pdone'), btn = pf.querySelector('button[type=submit]');
  const say = sayIn(done);
  const rows = () => [...list.querySelectorAll('.med')];
  const price = (n) => (P.price.find((t) => n <= t.max) || P.price[P.price.length - 1]).p;
  const renumber = () => {
    const r = rows();
    r.forEach((row, i) => {
      row.querySelector('.medn').textContent = fill(P.lab, { n: i + 1 });
      row.querySelector('.rm').hidden = r.length === 1;
      row.querySelector('[data-k=name]').required = true;
    });
    addBtn.hidden = r.length >= P.max;
    tot.textContent = `$${price(r.length)}`;
    $('#pcount').textContent = fill(P.count, { n: r.length });
    $('#pleft').textContent = r.length < P.max ? fill(P.left, { n: P.max - r.length }) : '';
  };
  const add = (focus) => {
    if (rows().length >= P.max) return;
    const row = tpl.content.firstElementChild.cloneNode(true);
    list.append(row); renumber();
    if (focus) row.querySelector('input').focus();
  };
  addBtn.addEventListener('click', () => add(true));
  list.addEventListener('click', (e) => {
    const b = e.target.closest('.rm'); if (!b) return;
    const row = b.closest('.med'), next = row.nextElementSibling || row.previousElementSibling;
    row.remove(); renumber();
    if (next) next.querySelector('input').focus();
  });
  add(false);
  const meds = () => rows().map((r) => Object.fromEntries([...r.querySelectorAll('input[data-k]')].map((i) => [i.dataset.k, i.value])));
  const body = () => ({ ...Object.fromEntries(new FormData(pf)), kind: 'pill', meds: meds(), ref });
  const paused = $('#paused');
  const status = shopStatus().then((s) => { if (paused) paused.hidden = !!s.open; return s; });
  pf.addEventListener('submit', async (e) => {
    e.preventDefault();
    done.hidden = true; done.textContent = '';
    const s = await status;
    if (!s.open || !s.clientId) return say(fill(C.form.notOpen, { email: C.email }));
    if (!$('#ppp').hasChildNodes()) checkout(pf, btn, '#ppp', body, say, (o) => { pf.hidden = true; say(fill(P.thanks, { name: o.name, q: o.q, total: o.total })); })(s);
  });
}

// Map dialog opened from the tagline
const dlg = $('#map');
if (dlg) {
  const S = C.map.stops, dot = $('#dot'), tip = $('#mapTip'), step = $('#mapStep'), back = $('#mapBack'), next = $('#mapNext');
  let i = 0;
  const show = () => {
    const s = S[i];
    dot.setAttribute('transform', `translate(${s.x} ${s.y})`);
    tip.innerHTML = `<strong>${s.name}.</strong> ${s.tip}`;
    step.textContent = `${i + 1} / ${S.length}`;
    back.disabled = i === 0; next.disabled = i === S.length - 1;
  };
  $('#mapOpen').addEventListener('click', () => { i = 0; show(); dlg.showModal(); });
  back.addEventListener('click', () => { if (i > 0) { i--; show(); } });
  next.addEventListener('click', () => { if (i < S.length - 1) { i++; show(); } });
  $('#mapClose').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
