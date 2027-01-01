// Home page markup. Text and prices come from data/content.js.
export function home(C, states) {
  const f = C.form, m = C.map;
  const route = m.stops.map((s, i) => `${i ? 'L' : 'M'}${s.x} ${s.y}`).join(' ');
  const opt = (p, i) => `<label class="opt"><input type="radio" name="pack" value="${i}"${i ? '' : ' checked'}> <span data-q="${p.q}" data-p="${p.p}"${p.free ? ' data-free="1"' : ''}>${p.free ? `${p.q} labels $${p.p} ${C.freeShip}` : `${p.q} labels $${p.p} + $${C.shipping} shipping`}</span></label>`;
  const steps = [['Order', 'Give us the number of someone you trust.'], ['Stick', 'Put the label on your phone or case.'], ['Get found', 'Whoever finds your phone has a number to call.']];
  return `<div class="cf">
<div class="bar"><span class="logo">Cell<b>Find</b>Now</span><a href="#order">${C.get}</a></div>
<header class="chero">
<h1><button type="button" id="mapOpen" class="taglink" aria-haspopup="dialog">${C.tagline}</button></h1>
<p class="sub">A phone return label with the number of someone you trust.</p>
<div class="tagcard" aria-hidden="true"><small>IF FOUND, CALL</small><strong>555-555-5555</strong></div>
<a class="go" href="#order">${C.get} · from $${C.price[0].p}</a>
<p class="sm">${C.shipNote} ${C.delivery}</p>
</header>
<p class="stat">${C.lead}</p>
<ol class="how">${steps.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
<section class="pics">${C.images.map((i) => `<img src="${i.src}" alt="${i.alt}" width="${i.w}" height="${i.h}" decoding="async">`).join('')}</section>
<section class="what">${C.intro.map((t) => `<p>${t}</p>`).join('')}</section>
<section id="order" class="get">
<h2>${C.get}</h2>
<p class="trust">${C.trust}</p>
<p class="trust give">${C.give}</p>
<p class="paused" id="paused" role="status" hidden>${C.pausedNote}</p>
<p class="fac"><button type="button" id="facToggle" class="taglink" aria-controls="of" aria-pressed="false">${C.facility.link}</button></p>
<form id="of">
<input type="hidden" name="facility" id="facFlag" value="">
<p class="facnote" id="facNote" hidden>${C.facility.note}</p>
<fieldset><legend>${f.choose}</legend>${C.price.map(opt).join('')}</fieldset>
<label class="f tellabel">${f.tel}<input id="tn" name="tel" type="tel" inputmode="tel" required pattern="\\(\\d{3}\\) \\d{3}-\\d{4}" placeholder="(555) 555-5555" autocomplete="off"><small class="telhint">${f.telHint}</small><small class="telhint">${f.telLook}</small></label>
<img class="lookimg" src="${f.lookImg.src}" alt="${f.lookImg.alt}" width="${f.lookImg.w}" height="${f.lookImg.h}">
<label class="f">${f.name}<input name="name" type="text" required autocomplete="name"></label>
<label class="f">${f.email}<input name="email" type="email" required autocomplete="email"></label>
<label class="f" id="facNameWrap" hidden>${C.facility.name}<input id="facName" name="facilityName" type="text" maxlength="100" autocomplete="organization"></label>
<div class="g2"><label class="f">${f.street}<input name="street" type="text" required autocomplete="address-line1"></label><label class="f"><span id="aptLabel">${f.apt}</span><input name="apt" type="text" autocomplete="address-line2"></label></div>
<div class="g3"><label class="f">${f.city}<input name="city" type="text" required autocomplete="address-level2"></label><label class="f">${f.state}<select name="state" required autocomplete="address-level1"><option value="">Select</option>${states.map(([a, n]) => `<option value="${a}">${n} (${a})</option>`).join('')}</select></label><label class="f">${f.zip}<input name="zip" type="text" required inputmode="numeric" pattern="\\d{5}(-?\\d{4})?" maxlength="10" autocomplete="postal-code"></label></div>
<p class="total">${f.total}: <strong id="tot" aria-live="polite"></strong></p>
<button class="btn" type="submit">${f.pay}</button>
<div id="pp"></div>
</form>
<div id="done" role="status" hidden></div>
</section>
<nav class="more"><a href="/pillbox/">${C.pill.link}</a><a href="/labels/">${C.gen.link}</a></nav>
</div>
<dialog id="map" aria-labelledby="mapT">
<h2 id="mapT">${m.title}</h2>
<svg viewBox="0 0 300 180" role="img" aria-label="Route map with six stops"><path d="${route}" class="route"/>
${m.stops.map((s, i) => `<g><circle cx="${s.x}" cy="${s.y}" r="7" class="pin"/><text x="${s.x}" y="${s.y + (i % 2 ? -13 : 22)}" text-anchor="middle">${s.name}</text></g>`).join('')}
<g id="dot"><rect x="-6" y="-10" width="12" height="20" rx="3"/><rect x="-4" y="5" width="8" height="2" class="lbl"/></g></svg>
<p id="mapTip" aria-live="polite"></p>
<div class="mapnav"><button type="button" class="btn sm" id="mapBack">${m.back}</button><span id="mapStep"></span><button type="button" class="btn sm" id="mapNext">${m.next}</button></div>
<button type="button" class="x" id="mapClose" aria-label="${m.close}">×</button>
</dialog>`;
}
