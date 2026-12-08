// Bob's order page. Talks to /api/admin/* (cookie login).
(() => {
  const $ = (s) => document.querySelector(s);
  const api = async (path, opts = {}) => {
    const r = await fetch(path, { credentials: 'same-origin', ...opts, headers: { 'content-type': 'application/json', ...(opts.headers || {}) } });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401) { show('login'); throw new Error('login'); }
    if (!r.ok || data.ok === false) throw new Error(data.error || 'Something went wrong.');
    return data;
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n) => `$${Number(n).toFixed(2)}`;
  const when = (iso) => iso ? new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';
  // USPS street-suffix and unit abbreviations (Publication 28). Only the street-type word is shortened,
  // never the street's own name: "814 Oakview Drive" -> "814 Oakview Dr", but "12 Court Street" -> "12 Court St".
  const SUFFIX = { avenue: 'Ave', boulevard: 'Blvd', circle: 'Cir', court: 'Ct', drive: 'Dr', expressway: 'Expy', freeway: 'Fwy', highway: 'Hwy', lane: 'Ln', parkway: 'Pkwy', place: 'Pl', plaza: 'Plz', road: 'Rd', square: 'Sq', street: 'St', terrace: 'Ter', trail: 'Trl', turnpike: 'Tpke', crossing: 'Xing', point: 'Pt', ridge: 'Rdg', heights: 'Hts', mountain: 'Mtn', center: 'Ctr', village: 'Vlg', ave: 'Ave', av: 'Ave', blvd: 'Blvd', cir: 'Cir', ct: 'Ct', dr: 'Dr', hwy: 'Hwy', ln: 'Ln', pkwy: 'Pkwy', pl: 'Pl', rd: 'Rd', st: 'St', ter: 'Ter', trl: 'Trl' };
  const UNIT = { apartment: 'Apt', apt: 'Apt', room: 'Rm', rm: 'Rm', suite: 'Ste', ste: 'Ste', building: 'Bldg', bldg: 'Bldg', floor: 'Fl', fl: 'Fl', unit: 'Unit', department: 'Dept', lot: 'Lot', space: 'Spc', trailer: 'Trlr' };
  const clean = (s) => String(s || '').replace(/\./g, '').replace(/\s+/g, ' ').trim();
  const shortStreet = (s) => {
    const t = clean(s).split(' ');
    // last suffix word, but never the first word of the street name (t[0] is usually the house number)
    for (let i = t.length - 1; i >= 2; i--) { const k = t[i].toLowerCase(); if (SUFFIX[k]) { t[i] = SUFFIX[k]; break; } }
    return t.join(' ');
  };
  const shortUnit = (s) => clean(s).split(' ').map((w) => UNIT[w.toLowerCase()] || w).join(' ');
  const addrRow = (o) => [o.name, [shortStreet(o.street), shortUnit(o.apt)].filter(Boolean).join(' '), `${o.city} ${o.state}`, o.zip];
  const show = (id) => { $('#login').hidden = id !== 'login'; $('#app').hidden = id !== 'app'; if (id === 'login') $('#pw').focus(); };

  let filter = 'unprinted', data = null, batch = [];

  async function load() {
    data = await api(`/api/admin/orders?filter=${filter}`);
    show('app');
    const s = data.settings;
    $('#envBadge').textContent = data.env === 'live' ? 'LIVE' : 'TEST MODE (Sandbox)';
    $('#envBadge').className = 'badge' + (data.env === 'live' ? ' live' : '');
    $('#shopState').className = 'shop' + (s.open ? ' open' : '');
    $('#shopText').textContent = s.open ? 'Taking orders' : 'Orders paused';
    $('#toggleShop').textContent = s.open ? 'Pause orders' : 'Open orders';
    $('#toggleShop').className = s.open ? 'small ghost' : 'small';
    if (document.activeElement !== $('#cap')) $('#cap').value = s.cap;
    $('#todayCount').textContent = `Paid today: ${data.today}${s.cap ? ` of ${s.cap}` : ''}`;
    for (const b of document.querySelectorAll('.tabs button')) {
      const f = b.dataset.f, n = data.counts[f] ?? 0;
      b.textContent = `${b.textContent.replace(/\s*\(\d+\)$/, '')} (${n})`;
      b.setAttribute('aria-pressed', String(f === filter));
      if (f === 'check') b.hidden = n === 0;
    }
    $('#copy30').hidden = filter !== 'unprinted';
    $('#excel').href = `/api/admin/export?filter=${filter}`;
    $('#excel').textContent = filter === 'unprinted' ? 'Download sheet for Google Sheets: address, phone, labels (all not printed)' : 'Download sheet for Google Sheets: address, phone, labels (this list)';
    $('#tools').hidden = !data.orders.length;
    render();
  }

  function render() {
    const L = $('#list');
    if (!data.orders.length) { L.innerHTML = `<p class="empty">${filter === 'unprinted' ? 'All caught up. No orders waiting to print.' : 'No orders here yet.'}</p>`; return; }
    L.innerHTML = data.orders.map((o) => `
      <article class="order${o.status === 'check' ? ' check' : ''}" data-id="${esc(o.id)}">
        <div class="row spread"><span><span class="pack">${o.pack_q} ${KIND[o.kind] ? KIND[o.kind].what : 'labels'}</span>${KIND[o.kind] ? ` <span class="fac">${KIND[o.kind].tag}</span>` : ''}${o.facility ? ' <span class="fac">Care facility</span>' : ''}${o.ref ? ` <span class="ref">via ${esc(o.ref)}</span>` : ''}</span><span class="status">${esc(label(o.status))}</span></div>
        ${KIND[o.kind] ? pillBlock(o) : `<div class="tel">${esc(o.tel)}</div>`}
        ${o.status === 'check' ? '<p class="warn">PayPal flagged this payment (amount mismatch or still pending). Check it in PayPal before shipping.</p>' : ''}
        <div class="addr"><strong>${esc(o.name)}</strong><br>${o.facility ? `${esc(o.facility)}<br>` : ''}${esc([o.street, o.apt].filter(Boolean).join(' '))}<br>${esc(o.city)} ${esc(o.state)} ${esc(o.zip)}</div>
        <div class="meta">${esc(o.email)} · ${money(o.total)} · ${when(o.paid_at || o.created_at)} · ${esc(o.id)}</div>
        <div class="row" style="margin-top:.6rem">${actions(o)}</div>
        <label class="credit">Order taker: <select data-credit>${creditOpts(o.ref)}</select></label>
      </article>`).join('');
  }
  // Custom label orders (pillbox, general): each label's printed lines, and how many copies.
  // Pillbox lines use Bob's format (same words as C.pill.fields[].prefix in content.js).
  const KIND = {
    pill: { tag: 'Pillbox', what: 'pillbox labels', lines: (m) => [`medn/drug: ${m.name || ''}`, `dosage: ${m.dose || ''}`, `frequency: ${m.freq || ''}`, `instrns: ${m.instr || ''}`] },
    gen: { tag: 'General', what: 'general labels', lines: (m) => [m.l1, m.l2, m.l3].filter(Boolean) }
  };
  const meds = (o) => { try { return JSON.parse(o.meds || '[]'); } catch { return []; } };
  const pillLines = (o, m) => KIND[o.kind].lines(m);
  const copies = (m) => (m.qty > 1 ? m.qty : 1);
  // Each label as a white "frame" with only its own lines, and a Copy button that copies just those lines
  // (ready to paste into one Nelko text box). The copies count stays outside the frame.
  const pillBlock = (o) => `<ol class="meds">${meds(o).map((m, i) => `<li>
          <div class="frame">${pillLines(o, m).map((l) => `<span>${esc(l) || '&nbsp;'}</span>`).join('')}</div>
          <div class="frow"><button type="button" class="small" data-copyone="${i}">Copy label ${i + 1}</button>${copies(m) > 1 ? `<em class="copies">Print ${copies(m)}</em>` : '<em class="copies one">Print 1</em>'}</div>
        </li>`).join('')}</ol>`;
  // Who gets credit for an order. Filled in by the partner link automatically; Bob can change it here.
  const creditOpts = (ref) => {
    const list = (data.partners || []).slice();
    if (ref && !list.some((p) => p.code === ref)) list.push({ code: ref, name: ref });
    return `<option value="">Nobody (Bob)</option>${list.map((p) => `<option value="${esc(p.code)}"${p.code === ref ? ' selected' : ''}>${esc(p.name)}</option>`).join('')}`;
  };
  const label = (s) => ({ paid: 'Not printed', printed: 'Printed', shipped: 'Shipped', check: 'Check payment', refunded: 'Refunded' })[s] || s;
  function actions(o) {
    const b = (st, t, cls = 'small') => `<button type="button" class="${cls}" data-set="${st}">${t}</button>`;
    const out = [];
    if (o.status === 'paid' || o.status === 'check') out.push(b('printed', 'Mark printed'));
    if (o.status === 'printed') out.push(b('shipped', 'Mark shipped'), b('paid', 'Undo', 'small ghost'));
    if (o.status === 'shipped') out.push(b('printed', 'Undo', 'small ghost'));
    if (o.status !== 'refunded') out.push(b('refunded', 'Mark refunded', 'link'));
    else out.push(b('paid', 'Undo refund', 'small ghost'));
    return out.join('');
  }

  async function setStatus(ids, status) {
    await api('/api/admin/orders', { method: 'POST', body: JSON.stringify({ ids, status }) });
    await load();
  }

  // Copy the next 30 (oldest first) in the same 4 columns as the Excel file, one address per line.
  async function copy30() {
    const unprinted = data.orders.slice().sort((a, b) => a.created_at.localeCompare(b.created_at));
    batch = unprinted.slice(0, 30);
    const text = batch.map((o) => addrRow(o).join('\t')).join('\n');
    $('#batch').hidden = false;
    $('#batchText').textContent = `${batch.length} address${batch.length === 1 ? '' : 'es'} copied. Paste them into your label app, print, then:`;
    $('#excelBatch').href = `/api/admin/export?ids=${batch.map((o) => o.id).join(',')}`;
    $('#markBatch').textContent = `Mark these ${batch.length} printed`;
    try { await navigator.clipboard.writeText(text); $('#copyFallback').hidden = true; }
    catch { $('#copyText').value = text; $('#copyFallback').hidden = false; $('#copyText').select(); $('#batchText').textContent = `${batch.length} addresses ready.`; }
  }

  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault(); $('#loginMsg').textContent = '';
    try { await api('/api/admin/login', { method: 'POST', body: JSON.stringify({ password: $('#pw').value }) }); $('#pw').value = ''; await load(); }
    catch (err) { if (err.message !== 'login') $('#loginMsg').textContent = err.message; else $('#loginMsg').textContent = 'Wrong password.'; }
  });
  $('#logout').addEventListener('click', async () => { await fetch('/api/admin/login', { method: 'DELETE' }); show('login'); });
  $('#toggleShop').addEventListener('click', async () => {
    const open = !data.settings.open;
    try { await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ open }) }); await load(); } catch (e) { msg(e.message); }
  });
  $('#saveCap').addEventListener('click', async () => {
    try { await api('/api/admin/settings', { method: 'POST', body: JSON.stringify({ cap: $('#cap').value || 0 }) }); msg('Daily limit saved.'); await load(); } catch (e) { msg(e.message); }
  });
  document.querySelector('.tabs').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-f]'); if (!b) return;
    filter = b.dataset.f; cancelBatch(); load().catch(() => {});
  });
  $('#list').addEventListener('click', async (e) => {
    const c = e.target.closest('button[data-copyone]');
    if (c) {
      const o = data.orders.find((x) => x.id === c.closest('.order').dataset.id);
      const m = meds(o)[Number(c.dataset.copyone)];
      try { await navigator.clipboard.writeText(pillLines(o, m).join('\n')); c.textContent = 'Copied ✓'; setTimeout(() => { c.textContent = `Copy label ${Number(c.dataset.copyone) + 1}`; }, 2500); }
      catch { msg('Could not copy. Press and hold the label text to copy it by hand.'); }
      return;
    }
    const b = e.target.closest('button[data-set]'); if (!b) return;
    b.disabled = true;
    try { await setStatus([b.closest('.order').dataset.id], b.dataset.set); } catch (err) { msg(err.message); b.disabled = false; }
  });
  $('#list').addEventListener('change', async (e) => {
    const sel = e.target.closest('select[data-credit]'); if (!sel) return;
    sel.disabled = true;
    try { await api('/api/admin/orders', { method: 'POST', body: JSON.stringify({ ids: [sel.closest('.order').dataset.id], credit: sel.value }) }); msg('Order taker saved.'); await load(); }
    catch (err) { msg(err.message); sel.disabled = false; }
  });
  $('#copy30').addEventListener('click', () => copy30().catch((e) => msg(e.message)));
  $('#markBatch').addEventListener('click', async () => {
    const n = batch.length;
    try { await setStatus(batch.map((o) => o.id), 'printed'); cancelBatch(); msg(`${n} orders marked printed.`); } catch (e) { msg(e.message); }
  });
  const cancelBatch = () => { batch = []; $('#batch').hidden = true; $('#copyFallback').hidden = true; };
  $('#cancelBatch').addEventListener('click', cancelBatch);
  const msg = (t) => { $('#toolMsg').textContent = t; };

  // Partners
  const pmsg = (t) => { $('#partnerMsg').textContent = t; };
  async function loadPartners() {
    const { partners } = await api('/api/admin/partners');
    const base = location.origin;
    $('#partners').innerHTML = partners.length ? partners.map((p) => `
      <div class="partner" data-code="${esc(p.code)}">
        <strong>${esc(p.name)}</strong>
        <div class="nums">${p.month} this month · ${p.orders} orders total · ${p.labels} labels</div>
        <div class="plink">Link to share: <strong>${esc(base)}/?ref=${esc(p.code)}</strong></div>
        <div class="plink">Their private page: <strong>${esc(base)}/partner/?k=${esc(p.key)}</strong></div>
        <div class="row" style="margin-top:.4rem">
          <button type="button" class="small ghost" data-copy="${esc(base)}/?ref=${esc(p.code)}">Copy link</button>
          <button type="button" class="small ghost" data-copy="${esc(base)}/partner/?k=${esc(p.key)}">Copy private page</button>
          <button type="button" class="link" data-remove="${esc(p.code)}">Remove</button>
        </div>
      </div>`).join('') : '<p class="meta">No partners yet.</p>';
  }
  $('#partnersBox').addEventListener('toggle', () => { if ($('#partnersBox').open) loadPartners().catch((e) => pmsg(e.message)); });
  $('#addPartner').addEventListener('submit', async (e) => {
    e.preventDefault();
    try { await api('/api/admin/partners', { method: 'POST', body: JSON.stringify({ name: $('#pName').value }) }); $('#pName').value = ''; pmsg('Partner added.'); await loadPartners(); }
    catch (err) { pmsg(err.message); }
  });
  $('#partners').addEventListener('click', async (e) => {
    const c = e.target.closest('[data-copy]'), r = e.target.closest('[data-remove]');
    if (c) { try { await navigator.clipboard.writeText(c.dataset.copy); pmsg('Copied.'); } catch { pmsg(c.dataset.copy); } }
    if (r) {
      if (r.dataset.sure !== '1') { r.dataset.sure = '1'; r.textContent = 'Tap again to remove'; return; }
      try { await api('/api/admin/partners', { method: 'DELETE', body: JSON.stringify({ code: r.dataset.remove }) }); pmsg('Removed.'); await loadPartners(); } catch (err) { pmsg(err.message); }
    }
  });

  load().catch((e) => { if (e.message !== 'login') { show('login'); $('#loginMsg').textContent = e.message; } });
  setInterval(() => { if (!$('#app').hidden && !batch.length) load().catch(() => {}); }, 60000);
})();
