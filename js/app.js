// Ilham Uddin — Workspace portfolio
// Progressive enhancement: without JS the sections read as a normal page.
(() => {
  const root = document.documentElement;
  const body = document.body;
  root.classList.remove('no-js');

  const page = body.dataset.page === 'case' ? 'case' : 'home';
  const DATA = window.WS_DATA[page];
  const ALL = [...window.WS_DATA.home.frames, ...window.WS_DATA.case.frames];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isPhone = () => window.matchMedia('(max-width: 759px)').matches;
  const isTablet = () => window.matchMedia('(max-width: 1099px)').matches && !isPhone();
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } },
  };
  if (!reduceMotion()) root.classList.add('js-motion');

  const canvas = $('#canvas');
  const frames = $$('.frame[data-frame]');
  const layersList = $('#layers-list');
  const inspectorBody = $('#inspector-body');
  const inspectorTabs = $('#inspector-tabs');
  const inspector = $('#inspector');
  const state = { mode: 'design', sel: DATA.frames[0].id, tab: 'inspect', thread: null, panel: 'canvas' };
  let spyPaused = 0;

  /* ---------- helpers ---------- */
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const frameData = (id) => DATA.frames.find((f) => f.id === id) || DATA.frames[0];
  const summary = (f) => {
    const pass = f.checks.filter((c) => c[1]).length;
    const todo = f.checks.length - pass;
    return todo ? `${pass} passed · ${todo} to do` : `${pass} passed`;
  };
  function scrollToFrame(id, smooth = true) {
    const el = document.getElementById(id);
    if (!el || !canvas) return;
    const top = el.getBoundingClientRect().top - canvas.getBoundingClientRect().top + canvas.scrollTop - 24;
    spyPaused = Date.now() + 900;
    canvas.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduceMotion() ? 'smooth' : 'auto' });
  }
  function withTransition(fn) {
    if (document.startViewTransition && !reduceMotion()) document.startViewTransition(fn);
    else fn();
  }

  /* ---------- layers ---------- */
  const layerIcon = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke-width="1.5"><path d="M3.5 1v12M10.5 1v12M1 3.5h12M1 10.5h12"/></svg>';
  layersList.innerHTML = DATA.frames.map((f) =>
    `<li><button type="button" class="layer" data-layer="${f.id}" aria-label="Go to ${esc(f.name.replace(/^\d+ /, ''))}">${layerIcon}<span class="layer__name">${esc(f.name)}</span><span class="layer__meta">h ${f.size.split(' × ')[1]}</span></button></li>`).join('');

  /* ---------- selection ---------- */
  function select(id, { scroll = false, fromSpy = false } = {}) {
    if (!DATA.frames.some((f) => f.id === id)) return;
    const changed = state.sel !== id;
    if (!fromSpy) spyPaused = Math.max(spyPaused, Date.now() + 900);
    state.sel = id;
    frames.forEach((fr) => fr.classList.toggle('is-selected', fr.dataset.frame === id));
    $$('.layer').forEach((b) => b.setAttribute('aria-current', b.dataset.layer === id ? 'true' : 'false'));
    if (changed || !fromSpy) renderInspector();
    if (scroll) scrollToFrame(id);
    if (!fromSpy && history.replaceState) history.replaceState(null, '', '#' + id);
  }

  /* ---------- inspector ---------- */
  const check = (c) => c[1]
    ? `<li class="check"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7.5" fill="#161616"/><path d="M4.8 8.3l2.1 2.1 4.3-4.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span>${esc(c[0])}</span><span class="check__tag">PASS</span></li>`
    : `<li class="check check--todo"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="none" stroke="#8A8A83" stroke-width="1.5" stroke-dasharray="3 2"/></svg><span>${esc(c[0])}</span><span class="check__tag">TODO</span></li>`;
  const arrow = '<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M2 7h9M8 4l3 3-3 3"/></svg>';

  function renderInspector() {
    if (state.mode === 'comments' && DATA.threads.length) return renderComments();
    inspectorTabs.hidden = false;
    $$('[role="tab"]', inspectorTabs).forEach((t) => {
      const on = t.dataset.tab === state.tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    const f = frameData(state.sel);
    const head = `<p class="k">Selected frame</p><div class="sel-head"><h2>${esc(f.name)}</h2><span>${summary(f)}</span></div>`;
    let content;
    if (state.tab === 'inspect') {
      content = `<p class="k">Properties</p><dl class="props">${f.props.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <p class="k">QA checks</p><ul class="checks">${f.checks.map(check).join('')}</ul>
        ${f.open ? `<a class="btn btn--ink btn--block" style="margin-top:16px" href="${f.open}">Open the case study →</a>` : ''}`;
    } else {
      const links = f.links.length ? f.links : [['No buttons here', 'Content only; the top bar still has Hire me and Present']];
      content = `<p class="k">Interactions from this frame</p><ul class="links">${links.map(([from, to]) => `<li class="link"><p>On click · ${esc(from)}</p><p>${arrow}${esc(to)}</p></li>`).join('')}</ul>
        <p class="note">Transitions 160 ms ease-out · dialogs 240 ms · instant with reduced motion.</p>`;
    }
    inspectorBody.setAttribute('role', 'tabpanel');
    inspectorBody.setAttribute('aria-labelledby', 'tab-' + state.tab);
    inspectorBody.innerHTML = `<div class="fade-in">${head}${content}</div>`;
  }

  function renderComments() {
    inspectorTabs.hidden = true;
    inspectorBody.removeAttribute('role');
    inspectorBody.removeAttribute('aria-labelledby');
    inspectorBody.innerHTML = `<div class="fade-in"><p class="k">Comments · ${DATA.threads.length} open</p><ul class="threads">${DATA.threads.map((t, i) => {
      const fr = ALL.find((f) => f.id === t.frame);
      return `<li><button type="button" class="thread" data-thread="${t.id}" aria-pressed="${state.thread === t.id}"><span class="thread__top"><span class="thread__n" aria-hidden="true">${i + 1}</span><strong>${esc(t.author)}</strong><span class="thread__where">on ${esc(fr ? fr.name : '')}</span></span><span class="thread__role">${esc(t.role)}</span><span class="thread__text">${esc(t.text)}</span></button></li>`;
    }).join('')}</ul><p class="note">Recommendations are quoted with permission from LinkedIn.</p></div>`;
  }

  function pickThread(id, scroll) {
    state.thread = id;
    $$('.pin').forEach((p) => p.setAttribute('aria-pressed', p.dataset.thread === id ? 'true' : 'false'));
    $$('.thread').forEach((t) => t.setAttribute('aria-pressed', t.dataset.thread === id ? 'true' : 'false'));
    const t = DATA.threads.find((x) => x.id === id);
    if (scroll && t) { select(t.frame, { fromSpy: true }); scrollToFrame(t.frame); }
  }

  /* ---------- modes ---------- */
  function setMode(mode, { persist = true, animate = true } = {}) {
    const apply = () => {
      state.mode = mode;
      body.classList.remove('mode-design', 'mode-comments', 'mode-present');
      body.classList.add('mode-' + mode);
      $$('[data-mode-btn]').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.modeBtn === 'present' ? mode === 'present' : mode !== 'present') ? 'true' : 'false'));
      const ct = $('#tool-comment');
      if (ct) ct.setAttribute('aria-pressed', mode === 'comments' ? 'true' : 'false');
      const st = $('#tool-select');
      if (st) st.setAttribute('aria-pressed', mode === 'design' ? 'true' : 'false');
      const label = $('#status-mode');
      if (label) label.textContent = mode === 'present' ? 'Present' : mode === 'comments' ? 'Comment mode' : 'Design mode';
      if (mode === 'present') { hideTip(); closeDrawer(); }
      if (mode === 'comments' && !state.thread && DATA.threads[0]) state.thread = DATA.threads[0].id;
      renderInspector();
      if (state.thread) pickThread(state.thread, false);
      revealSetup();
    };
    if (animate) withTransition(apply); else apply();
    if (persist) store.set('ws-mode', mode === 'present' ? 'present' : 'design');
  }

  /* ---------- phone panels + tablet drawer ---------- */
  function setPanel(panel) {
    state.panel = panel;
    body.classList.remove('panel-canvas', 'panel-layers', 'panel-inspect');
    body.classList.add('panel-' + panel);
    $$('.mtabs [role="tab"]').forEach((t) => t.setAttribute('aria-selected', t.dataset.panel === panel ? 'true' : 'false'));
  }
  function openDrawer() { inspector.classList.add('is-open'); $('#inspect-toggle').setAttribute('aria-expanded', 'true'); }
  function closeDrawer() { inspector.classList.remove('is-open'); const t = $('#inspect-toggle'); if (t) t.setAttribute('aria-expanded', 'false'); }

  /* ---------- welcome tip ---------- */
  const tip = $('#tip');
  function hideTip() { if (tip && !tip.hidden) { tip.hidden = true; store.set('ws-tip-done', '1'); } }

  /* ---------- present-mode reveals ---------- */
  let io;
  function revealSetup() {
    if (!root.classList.contains('js-motion') || !('IntersectionObserver' in window)) return;
    if (io) io.disconnect();
    if (state.mode !== 'present') return;
    io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }), { root: canvas, rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    $$('[data-reveal]').forEach((el) => { if (!el.classList.contains('is-in')) io.observe(el); });
  }

  /* ---------- scroll spy: the layer follows what you're reading ---------- */
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      if (Date.now() < spyPaused) return;
      const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (hit) select(hit.target.dataset.frame, { fromSpy: true });
    }, { root: canvas, rootMargin: '-20% 0px -70% 0px' });
    frames.forEach((f) => spy.observe(f));
  }

  /* ---------- brief dialog ---------- */
  const brief = $('#brief');
  const sent = $('#sent');
  const form = $('#brief-form');
  let opener = null;
  function openBrief() {
    opener = document.activeElement;
    hideTip();
    form.reset();
    clearErrors();
    updatePurpose();
    brief.showModal();
    $('#b-name').focus();
  }
  function clearErrors() {
    $$('[aria-invalid="true"]', form).forEach((el) => el.setAttribute('aria-invalid', 'false'));
    $$('.field__error, .form-error', form).forEach((el) => { el.hidden = true; });
  }
  function updatePurpose() {
    const v = (form.querySelector('input[name="purpose"]:checked') || {}).value;
    $('#b-msg-label').textContent = v === 'freelance' ? 'About the project' : v === 'hello' ? 'Your message' : 'About the role';
  }
  form.addEventListener('change', (e) => { if (e.target.name === 'purpose') updatePurpose(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();
    const email = $('#b-email');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.setAttribute('aria-invalid', 'true');
      $('#b-email-err').hidden = false;
      email.focus();
      return;
    }
    const btn = $('#b-send');
    btn.disabled = true;
    btn.textContent = 'Sending…';
    try {
      const res = await fetch(form.getAttribute('action') || '/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(new FormData(form)).toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      brief.close();
      $('#sent-done').textContent = state.mode === 'present' ? 'Done' : 'Back to the workspace';
      sent.showModal();
    } catch (err) {
      $('#b-form-err').hidden = false;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Send brief';
    }
  });
  [brief, sent].forEach((d) => d.addEventListener('close', () => { if (opener && opener.focus) opener.focus(); }));
  [brief, sent].forEach((d) => d.addEventListener('click', (e) => { if (e.target === d) d.close(); }));

  /* ---------- one delegated click handler for every [data-action] ---------- */
  document.addEventListener('click', (e) => {
    const layer = e.target.closest('[data-layer]');
    if (layer) {
      select(layer.dataset.layer, { scroll: true });
      if (isPhone()) setPanel('canvas');
      return;
    }
    const label = e.target.closest('[data-select]');
    if (label) {
      select(label.dataset.select);
      if (isPhone()) setPanel('inspect');
      else if (isTablet()) openDrawer();
      return;
    }
    const pin = e.target.closest('.pin');
    if (pin) { pickThread(pin.dataset.thread, false); return; }
    const thread = e.target.closest('[data-thread].thread');
    if (thread) { pickThread(thread.dataset.thread, true); if (isPhone()) setPanel('canvas'); return; }
    const tab = e.target.closest('#inspector-tabs [role="tab"]');
    if (tab) { state.tab = tab.dataset.tab; renderInspector(); return; }
    const mtab = e.target.closest('.mtabs [role="tab"]');
    if (mtab) { setPanel(mtab.dataset.panel); return; }

    const a = e.target.closest('[data-action]');
    if (!a) return;
    if (a.tagName === 'A') e.preventDefault();
    switch (a.dataset.action) {
      case 'top': select(DATA.frames[0].id); canvas.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); if (isPhone()) setPanel('canvas'); break;
      case 'design': setMode('design'); break;
      case 'present': setMode('present'); break;
      case 'workspace': setMode('design'); setPanel('canvas'); break;
      case 'comments': setMode(state.mode === 'comments' ? 'design' : 'comments'); break;
      case 'hire': openBrief(); break;
      case 'close-brief': brief.close(); break;
      case 'close-sent': sent.close(); break;
      case 'tip-done': hideTip(); break;
      case 'tip-present': hideTip(); setMode('present'); break;
      case 'inspect-toggle': inspector.classList.contains('is-open') ? closeDrawer() : openDrawer(); break;
      case 'close-drawer': closeDrawer(); break;
      default: break;
    }
  });

  /* ---------- keyboard ---------- */
  inspectorTabs.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    state.tab = state.tab === 'inspect' ? 'proto' : 'inspect';
    renderInspector();
    $(`#tab-${state.tab}`).focus();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || brief.open || sent.open) return;
    if (tip && !tip.hidden) { hideTip(); return; }
    if (inspector.classList.contains('is-open')) { closeDrawer(); return; }
    if (state.mode === 'present' && !isPhone()) setMode('design');
  });

  /* ---------- start ---------- */
  const saved = store.get('ws-mode');
  const startMode = saved === 'present' || saved === 'design' ? saved : (isPhone() ? 'present' : 'design');
  setMode(startMode, { persist: false, animate: false });
  setPanel('canvas');
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash && DATA.frames.some((f) => f.id === hash)) {
    select(hash, { fromSpy: true });
    requestAnimationFrame(() => scrollToFrame(hash, false));
  } else {
    select(DATA.frames[0].id, { fromSpy: true });
  }
  if (tip && page === 'home' && startMode !== 'present' && !isPhone() && !store.get('ws-tip-done')) tip.hidden = false;
})();
