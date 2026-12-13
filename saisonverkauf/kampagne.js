'use strict';
/* ===== Tutorial-Kampagne · gemeinsamer Motor (Haupt-App und Markthilfe) =====
   Missionen bestehen aus Aufgaben. Die App prüft laufend, ob die Aufgabe erledigt ist,
   zeigt auf Knopfdruck eine Markierung und vergibt am Ende Sterne. */
const Camp = {
  key: null, missions: [], hooks: {}, st: null, mem: {}, ctx: {}, timer: null, since: 0, hintOn: false, busy: false,
  init(key, missions, hooks) {
    this.key = key; this.missions = missions; this.hooks = hooks;
    try { this.st = JSON.parse(localStorage.getItem(key)) || null; } catch (e) { }
    this.st = Object.assign({ active: null, step: 0, stars: {}, hints: 0, skips: 0, name: '', mem: {} }, this.st || {});
    if (this.st.active && !hooks.isPractice()) this.st.active = null;
    this.mem = this.st.mem || {};
    this.save();
    if (this.st.active) setTimeout(() => this.enterStep(true), 400);
  },
  save() { this.st.mem = this.mem; try { localStorage.setItem(this.key, JSON.stringify(this.st)); } catch (e) { } },
  mission(id = this.st.active) { return this.missions.find(m => m.id === id); },
  steps() { const m = this.mission(); return m ? m.steps : []; },
  cur() { return this.steps()[this.st.step]; },
  recommended() { return this.missions.find(m => !this.st.stars[m.id]) || null; },
  totalStars() { return Object.values(this.st.stars).reduce((a, b) => a + b, 0); },
  start(id) {
    if (!this.hooks.isPractice()) { this.hooks.startPractice(id); return; }
    const m = this.mission(id); if (!m) return;
    closeAll();
    this.st.active = id; this.st.step = 0; this.st.hints = 0; this.st.skips = 0; this.mem = {};
    try { m.setup && m.setup(this.mem); } catch (e) { console.error(e); }
    save(); render(); window.scrollTo(0, 0); this.save();
    this.enterStep();
  },
  enterStep(resume) {
    const s = this.cur(); if (!s) { this.finish(); return; }
    if (s.avail && !s.avail(this.mem)) { this.st.step++; this.save(); this.enterStep(); return; }
    this.ctx = resume && this.mem._ctx ? this.mem._ctx : (s.start ? (s.start(this.mem) || {}) : {});
    this.mem._ctx = this.ctx; this.save();
    this.since = Date.now(); this.hintOn = false; this.hideRing(); this.quizWrong = false;
    document.body.classList.add('campaign'); this.drawCard();
    clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 400);
  },
  tick() {
    if (!this.st.active || this.busy) return;
    const s = this.cur(); if (!s) return;
    if (!document.getElementById('camp')) this.drawCard();
    if (!s.type || s.type === 'task' || s.type === 'action') {
      let ok = false; try { ok = !!s.check(this.ctx, this.mem); } catch (e) { }
      if (ok) { this.done(); return; }
    }
    if (this.hintOn) this.placeRing(); else this.hideRing();
  },
  done(skipped) {
    this.busy = true; this.hideRing(); const mid = this.st.active, stp = this.st.step;
    const card = document.getElementById('camp');
    if (card && !skipped) { card.querySelector('.cbody').innerHTML = '<div class="cdone">✓ Geschafft!</div>'; if (navigator.vibrate) navigator.vibrate(40); }
    setTimeout(() => { this.busy = false; if (this.st.active !== mid || this.st.step !== stp) return; this.st.step++; this.save(); if (this.st.step >= this.steps().length) this.finish(); else this.enterStep(); }, skipped ? 50 : 750);
  },
  skip() { this.st.skips++; this.save(); this.done(true); },
  hint() { this.st.hints++; this.hintOn = true; this.save(); this.placeRing(); },
  stop() { clearInterval(this.timer); this.st.active = null; this.save(); this.removeCard(); },
  finish() {
    const m = this.mission(); clearInterval(this.timer); this.removeCard();
    const stars = Math.max(1, 3 - Math.min(2, this.st.skips + (this.st.hints >= 3 ? 1 : 0)));
    this.st.stars[m.id] = Math.max(this.st.stars[m.id] || 0, stars); this.st.active = null; this.save();
    try { m.cleanup && m.cleanup(this.mem); } catch (e) { }
    save(); render();
    const next = this.recommended(); const all = !next;
    openSheet(() => ({
      html: `<div style="text-align:center;padding:10px 0 4px"><div style="font-size:46px;letter-spacing:4px">${'<span style="color:#E2A72E">★</span>'.repeat(stars)}${'<span style="color:#D8CDB8">★</span>'.repeat(3 - stars)}</div>
        <h2 style="margin:8px 0 4px">Mission geschafft!</h2><p class="mute">${esc(m.title)}${stars === 3 ? ' · perfekt gelöst' : stars === 2 ? ' · gut gemacht' : ' · geschafft, beim nächsten Mal ohne Überspringen gibt es mehr Sterne'}</p>
        <p class="small mute">Insgesamt: ${this.totalStars()} von ${this.missions.length * 3} Sternen</p></div>
        ${all ? '<button class="btn p wide" id="cu">Urkunde ansehen 🏆</button>' : `<button class="btn p wide" id="cn">Weiter: ${esc(next.title)}</button>`}
        <button class="btn wide" id="co" style="margin-top:8px">Zur Übersicht</button>`,
      mount: p => { p.querySelector('#cn')?.addEventListener('click', () => this.start(next.id)); p.querySelector('#cu')?.addEventListener('click', () => { closeSheet(); this.certificate(); }); p.querySelector('#co').onclick = () => { closeSheet(); this.menu(); }; },
    }));
  },
  /* ---------- Missionskarte ---------- */
  drawCard() {
    const s = this.cur(); const m = this.mission(); if (!s || !m) return;
    let el = document.getElementById('camp'); if (!el) { el = document.createElement('div'); el.id = 'camp'; document.body.appendChild(el); }
    const txt = typeof s.t === 'function' ? s.t(this.mem, this.ctx) : s.t; const n = this.steps().length;
    let foot = '';
    if (s.type === 'info') foot = `<button class="btn sm p" id="cw">${esc(s.button || 'Weiter')}</button>`;
    else if (s.type === 'action') foot = `<button class="btn sm p" id="ca">${esc(s.button)}</button>`;
    else if (s.type === 'quiz') { const opts = s.options(this.mem, this.ctx); foot = `<div class="qopts">${opts.map((o, i) => `<button class="btn sm" data-q="${i}">${esc(o.label)}</button>`).join('')}</div>${this.quizWrong ? '<div class="small neg" style="width:100%">Nicht ganz, versuch es nochmal.</div>' : ''}`; this._opts = opts; }
    if (!s.type || s.type === 'task' || s.type === 'action') foot += `${s.hint ? '<button class="btn sm" id="ch">💡 Tipp</button>' : ''}<button class="btn sm g" id="cs">Überspringen</button>`;
    el.innerHTML = `<div class="chead" id="cm"><span class="cbadge">🎯 ${m.no}</span><b class="grow">${esc(m.title)}</b><span class="small mute">${this.st.step + 1}/${n}</span><button class="x" id="cx" aria-label="Kampagne pausieren" style="color:var(--sub);width:30px;height:30px">×</button></div>
      <div class="cprog"><span style="width:${Math.round(this.st.step / n * 100)}%"></span></div>
      <div class="cbody"><div class="ctext">${txt}</div><div class="cfoot">${foot}</div></div>`;
    el.querySelector('#cx').onclick = e => { e.stopPropagation(); this.pauseAsk(); };
    el.querySelector('#cm').onclick = () => el.classList.toggle('min');
    el.querySelector('#cw')?.addEventListener('click', () => this.done());
    el.querySelector('#ca')?.addEventListener('click', () => { try { s.action(this.mem, this.ctx); } catch (e) { console.error(e); } });
    el.querySelector('#ch')?.addEventListener('click', () => this.hint());
    el.querySelector('#cs')?.addEventListener('click', () => this.skip());
    el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const o = this._opts[+b.dataset.q]; if (o.ok) this.done(); else { this.quizWrong = true; this.st.hints++; this.save(); this.drawCard(); } });
    this.fitCard();
  },
  fitCard() { const el = document.getElementById('camp'); if (el) document.body.style.setProperty('--camph', el.offsetHeight + 'px'); },
  removeCard() { document.getElementById('camp')?.remove(); this.hideRing(); document.body.classList.remove('campaign'); },
  pauseAsk() {
    openSheet(() => ({
      html: `<h2>Kampagne pausieren?</h2><p class="mute">Dein Fortschritt bleibt gespeichert. Du kannst die Mission später über Zahnrad → Hilfe → „Tutorial-Kampagne“ neu starten.</p>
        <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Weiterspielen</button><button class="btn p" id="pp">Pausieren</button></div>`,
      mount: p => p.querySelector('#pp').onclick = () => { closeSheet(); this.stop(); toast('Kampagne pausiert'); },
    }));
  },
  /* ---------- Markierung ---------- */
  targets() {
    const s = this.cur(); if (!s || !s.hint) return [];
    let sels = typeof s.hint === 'function' ? s.hint(this.mem, this.ctx) : s.hint; if (!Array.isArray(sels)) sels = [sels];
    const vis = x => { const r = x.getBoundingClientRect(); return r.width && r.height && !x.closest('[hidden]') && getComputedStyle(x).visibility !== 'hidden'; };
    const out = [];
    for (const sel of sels) {
      if (!sel) continue; const e = (typeof sel === 'string' ? [...document.querySelectorAll(sel)] : [sel]).find(vis);
      if (e) { out.push(e); if (!s.multi) break; } // bei mehrteiligen Aufgaben alle offenen Stellen markieren
    }
    return out;
  },
  placeRing() {
    const ts = this.targets(); let box = document.getElementById('camprings');
    if (!ts.length) { this.hideRing(); return; }
    if (!box) { box = document.createElement('div'); box.id = 'camprings'; document.body.appendChild(box); }
    const top = parseFloat(getComputedStyle(document.body).getPropertyValue('--camph')) || 0;
    const t = ts[0];
    // Nur EINMAL pro neuem Ziel hinscrollen – danach darf man frei scrollen
    if (t !== this._ringTarget) { this._ringTarget = t; const b0 = t.getBoundingClientRect(); if (b0.bottom < top + 10 || b0.top > window.innerHeight - 70) t.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    while (box.children.length < ts.length) { const r = document.createElement('div'); r.className = 'campring'; box.appendChild(r); }
    while (box.children.length > ts.length) box.lastChild.remove();
    let up = false, down = false;
    ts.forEach((el, i) => { const b = el.getBoundingClientRect(); Object.assign(box.children[i].style, { left: b.left - 5 + 'px', top: b.top - 5 + 'px', width: b.width + 10 + 'px', height: b.height + 10 + 'px' }); if (b.bottom < top + 10) up = true; else if (b.top > window.innerHeight - 70) down = true; });
    // Liegt ein Ziel außerhalb des Bildschirms: kleiner Wegweiser statt Zwangs-Scrollen
    let pill = document.getElementById('camppill'); const off = down ? 'down' : up ? 'up' : null;
    if (off) {
      if (!pill) { pill = document.createElement('button'); pill.id = 'camppill'; document.body.appendChild(pill); }
      pill.onclick = () => { const b = this.targets().find(x => { const r = x.getBoundingClientRect(); return r.bottom < top + 10 || r.top > window.innerHeight - 70; }); b && b.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      pill.textContent = off === 'up' ? '💡 Tipp ist weiter oben ↑' : '💡 Tipp ist weiter unten ↓'; pill.className = off;
    } else pill?.remove();
  },
  hideRing() { document.getElementById('camprings')?.remove(); document.getElementById('camppill')?.remove(); this._ringTarget = null; },
  /* ---------- Übersicht und Urkunde ---------- */
  menu() {
    const rec = this.recommended();
    openSheet(() => ({
      html: `<h2>Tutorial-Kampagne</h2><p class="mute small">Lerne die App spielerisch kennen: Jede Mission sagt dir, was du tun sollst, und du machst es gleich selbst, im Übungsmodus mit Beispieldaten. Für jede Mission gibt es bis zu 3 Sterne.</p>
        <div class="totalbox" style="cursor:default;text-align:center"><span style="font-size:22px;color:#E2A72E">★</span> <b style="font-size:20px">${this.totalStars()} / ${this.missions.length * 3}</b> <span class="mute small">Sterne</span></div>
        ${this.missions.map(m => { const s = this.st.stars[m.id] || 0; return `<button class="vbtn" data-m="${m.id}" style="align-items:flex-start"><span><span class="cbadge">${m.no}</span> ${esc(m.title)}${rec && rec.id === m.id ? ' <span class="badge">empfohlen</span>' : ''}<br><small>${esc(m.desc)}</small></span><span style="white-space:nowrap;font-size:17px">${'<span style="color:#E2A72E">★</span>'.repeat(s)}${'<span style="color:#D8CDB8">★</span>'.repeat(3 - s)}</span></button>`; }).join('')}
        <p class="mute small">Empfohlen ist die Reihenfolge von oben nach unten, du kannst aber jede Mission frei wählen und beliebig oft wiederholen.</p>
        <div class="btns">${!rec ? '<button class="btn sm p" id="cu">Urkunde 🏆</button>' : ''}<button class="btn sm g" id="cr">Sterne zurücksetzen</button><span style="flex:1"></span><button class="btn sm" data-act="close">Schließen</button></div>`,
      mount: p => {
        p.querySelectorAll('[data-m]').forEach(b => b.onclick = () => this.start(b.dataset.m));
        p.querySelector('#cu')?.addEventListener('click', () => this.certificate());
        p.querySelector('#cr').onclick = () => confirmSheet('Sterne zurücksetzen?', 'Alle gesammelten Sterne werden auf null gesetzt.', 'Zurücksetzen', () => { this.st.stars = {}; this.save(); refreshSheet(); }, true);
      },
    }), { full: true });
  },
  certificate() {
    openSheet(() => ({
      html: `<div style="background:#FFFDF6;border:3px double var(--acc);border-radius:16px;padding:22px 16px;text-align:center;margin-top:6px">
        <div style="font-size:40px">🏆</div><div style="font-family:Georgia,serif;font-size:26px;font-weight:700;color:var(--pri2);margin:4px 0">Urkunde</div>
        <p style="margin:6px 0">${this.st.name ? 'für <b>' + esc(this.st.name) + '</b>' : 'für die neue Kassen-Profi-Person'}</p>
        <p class="mute" style="margin:6px 0">hat alle ${this.missions.length} Missionen von „${esc(this.hooks.appName)}“ gemeistert</p>
        <div style="font-size:26px;color:#E2A72E;margin:8px 0">★ ${this.totalStars()} / ${this.missions.length * 3}</div>
        <p class="small mute">${dFull(dayStr())}</p></div>
        <div class="fld" style="margin-top:12px"><span>Name auf der Urkunde</span><input id="cnm" value="${esc(this.st.name)}" placeholder="Dein Name"></div>
        <div class="btns" style="justify-content:flex-end"><button class="btn" data-act="close">Schließen</button><button class="btn p" id="cok">Name übernehmen</button></div>`,
      mount: p => p.querySelector('#cok').onclick = () => { this.st.name = p.querySelector('#cnm').value.trim(); this.save(); refreshSheet(); },
    }));
  },
};
window.addEventListener('resize', () => { Camp.fitCard(); if (Camp.hintOn) Camp.placeRing(); });
document.addEventListener('scroll', () => { if (Camp.hintOn) Camp.placeRing(); }, true);

/* Hilfsfunktionen für Missionen */
const camp$ = sel => document.querySelector(sel);
const sheetTitle = () => (document.querySelector('#sheet .panel h2') || {}).textContent || '';
const sheetIsOpen = () => !!document.querySelector('#sheet .panel');
function shuffled(a) { return a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]); }
