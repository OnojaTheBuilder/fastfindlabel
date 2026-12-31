import { C } from '../data/content.js';
const $ = (s) => document.querySelector(s);
const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

// Partner link (fastfindlabel.com/?ref=name): remember it for 30 days so the partner gets credit. ?ref=none clears it.
const REF_DAYS = 30;
const ref = (() => {
  const fresh = (new URLSearchParams(location.search).get('ref') || '').trim().toLowerCase();
  try {
    if (fresh === 'none') { localStorage.removeItem('ffl_ref'); return ''; } // fastfindlabel.com/?ref=none forgets any partner link
    if (/^[a-z0-9][a-z0-9-]{1,29}$/.test(fresh)) { localStorage.setItem('ffl_ref', JSON.stringify({ c: fresh, t: Date.now() })); return fresh; }
    const s = JSON.parse(localStorage.getItem('ffl_ref') || 'null');
    if (s && Date.now() - s.t < REF_DAYS * 864e5) return s.c;
  } catch { /* storage blocked */ }
  return fresh !== 'none' && /^[a-z0-9][a-z0-9-]{1,29}$/.test(fresh) ? fresh : '';
})();


// New Year greeting: hide it after its end date.
const ny = $('#ny');
if (ny && Date.now() > Date.parse(`${ny.dataset.until}T23:59:59`)) ny.hidden = true;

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

// Custom label pages (/pillbox/, /labels/): several different labels, each with copies. $ per label, minimum, free shipping.
const pf = $('#pf');
if (pf) {
  const kind = pf.dataset.kind, K = C[kind], U = C.custom;
  const list = $('#meds'), tpl = $('#medTpl'), addBtn = $('#addMed'), tot = $('#ptot'), done = $('#pdone'), short = $('#pshort'), btn = pf.querySelector('button[type=submit]');
  const say = sayIn(done);
  const rows = () => [...list.querySelectorAll('.med')];
  const qtyOf = (row) => { const v = Number.parseInt(row.querySelector('[data-q]').value, 10); return v >= 1 ? Math.min(v, K.copiesMax) : 1; };
  const count = () => rows().reduce((n, r) => n + qtyOf(r), 0);
  const update = () => {
    const r = rows(), n = count();
    r.forEach((row, i) => {
      row.querySelector('.medn').textContent = fill(U.lab, { n: i + 1 });
      row.querySelector('.rm').hidden = r.length === 1;
      row.querySelectorAll('[data-req]').forEach((x) => { x.required = true; });
    });
    addBtn.hidden = r.length >= K.max;
    tot.textContent = `$${n * K.each}`;
    $('#pcount').textContent = fill(U.count, { n });
    $('#pleft').textContent = r.length < K.max ? fill(U.left, { n: K.max - r.length }) : '';
    short.hidden = n >= K.min;
    short.textContent = n < K.min ? fill(U.short, { min: K.min, n: K.min - n }) : '';
  };
  const add = (focus) => {
    if (rows().length >= K.max) return;
    const row = tpl.content.firstElementChild.cloneNode(true);
    list.append(row); update();
    if (focus) row.querySelector('input').focus();
  };
  addBtn.addEventListener('click', () => add(true));
  list.addEventListener('click', (e) => {
    const step = e.target.closest('.qm, .qp');
    if (step) {
      const q = step.closest('.qbox').querySelector('[data-q]');
      q.value = Math.max(1, Math.min(K.copiesMax, qtyOf(step.closest('.med')) + (step.classList.contains('qp') ? 1 : -1)));
      return update();
    }
    const b = e.target.closest('.rm'); if (!b) return;
    const row = b.closest('.med'), next = row.nextElementSibling || row.previousElementSibling;
    row.remove(); update();
    if (next) next.querySelector('input').focus();
  });
  list.addEventListener('input', (e) => { if (e.target.matches('[data-q]')) update(); });
  list.addEventListener('change', (e) => { if (e.target.matches('[data-q]')) { e.target.value = qtyOf(e.target.closest('.med')); update(); } });
  add(false);
  const items = () => rows().map((r) => ({ ...Object.fromEntries([...r.querySelectorAll('input[data-k]')].map((i) => [i.dataset.k, i.value])), qty: qtyOf(r) }));
  const body = () => ({ ...Object.fromEntries(new FormData(pf)), kind, items: items(), ref });
  const paused = $('#paused');
  const status = shopStatus().then((s) => { if (paused) paused.hidden = !!s.open; return s; });
  pf.addEventListener('submit', async (e) => {
    e.preventDefault();
    done.hidden = true; done.textContent = '';
    if (count() < K.min) { short.hidden = false; short.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    const s = await status;
    if (!s.open || !s.clientId) return say(fill(C.form.notOpen, { email: C.email }));
    if (!$('#ppp').hasChildNodes()) checkout(pf, btn, '#ppp', body, say, (o) => { pf.hidden = true; say(fill(U.thanks, { name: o.name, q: o.q, total: o.total, what: K.what })); })(s);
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
