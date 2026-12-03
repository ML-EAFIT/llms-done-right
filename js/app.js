/* Enrutado por hash, sección «Aprende», ventana de conceptos y avisos. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const VIEWS = ['inicio', 'crear', 'galeria', 'aprende'];
  let modalMount = null, toastT = 0;

  const App = window.App = {
    current: '',
    toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); },
    openConcept(id) {
      const c = Concepts.BY[id]; if (!c) return;
      $('modalTag').textContent = c.tag; $('modalTitle').textContent = c.title; $('modalText').innerHTML = '<p><b>' + c.lead + '</b></p>' + c.body;
      $('modalCta').innerHTML = App.current === 'crear' ? '<button class="btn primary" id="modalOk">Entendido</button>' : '<a class="btn primary" href="#/crear" id="modalGo">Probarlo en el constructor →</a>';
      $('modal').hidden = false;
      if (modalMount) Concepts.unmount(modalMount);
      const old = $('modalCanvas'), cv = old.cloneNode(false); old.parentNode.replaceChild(cv, old); // descarta los escuchadores anteriores
      modalMount = Concepts.mount(cv, id);
    },
    closeModal() { $('modal').hidden = true; if (modalMount) { Concepts.unmount(modalMount); modalMount = null; } }
  };

  function parse() {
    const h = location.hash.replace(/^#\/?/, ''), i = h.indexOf('?'), name = (i < 0 ? h : h.slice(0, i)) || 'inicio', q = {};
    if (i >= 0) h.slice(i + 1).split('&').forEach(kv => { const j = kv.indexOf('='); if (j > 0) q[kv.slice(0, j)] = decodeURIComponent(kv.slice(j + 1)); });
    return { name: VIEWS.indexOf(name) >= 0 ? name : 'inicio', q };
  }
  function route() {
    const r = parse(), changed = r.name !== App.current;
    if (changed) {
      App.closeModal();
      VIEWS.forEach(v => { $('v-' + v).hidden = v !== r.name; });
      [...$('nav').children].forEach(a => a.classList.toggle('on', a.dataset.v === r.name));
      if (App.current === 'crear') Builder.hide(); if (App.current === 'galeria') Gallery.hide(); if (App.current === 'inicio') Gallery.hideHero();
      App.current = r.name; window.scrollTo(0, 0);
    }
    if (r.name === 'crear') Builder.show(r.q); else if (r.name === 'galeria') Gallery.show(r.q); else if (r.name === 'inicio') Gallery.showHero();
  }

  function initLearn() {
    const grid = $('learnGrid');
    Concepts.LIST.forEach((c, i) => {
      const card = document.createElement('article'); card.className = 'lcard'; card.tabIndex = 0;
      card.innerHTML = '<canvas></canvas><div class="lcard-b"><span class="f-num">' + String(i + 1).padStart(2, '0') + '</span><span class="f-tag">' + c.tag + '</span><h3>' + c.title + '</h3><p>' + c.lead + '</p></div>';
      card.addEventListener('click', () => App.openConcept(c.id));
      card.addEventListener('keydown', e => { if (e.key === 'Enter') App.openConcept(c.id); });
      grid.appendChild(card); Concepts.mount(card.querySelector('canvas'), c.id);
    });
    $('glossary').innerHTML = Object.keys(Concepts.GLOSS).sort((a, b) => a.localeCompare(b)).map(k => '<div><dt>' + k + '</dt><dd>' + Concepts.GLOSS[k] + '</dd></div>').join('');
  }

  function start() {
    const G = window.GALLERY;
    $('homeCount').textContent = $('hsModels').textContent = G.length;
    $('hsOrgs').textContent = new Set(G.map(m => m.org)).size;
    $('hsLayers').textContent = TF.fmtInt(G.reduce((a, m) => a + m.layers, 0));
    initLearn();
    Gallery.init(); Builder.init(); Gallery.initHero($('homeCanvas'));
    $('modalX').addEventListener('click', App.closeModal);
    $('modal').addEventListener('click', e => { if (e.target === $('modal') || e.target.id === 'modalOk' || e.target.id === 'modalGo') App.closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) App.closeModal(); });
    window.addEventListener('hashchange', route);
    route();
  }
  // Modo de depuración (?debug): muestra los errores de JavaScript en pantalla.
  if (/[?&]debug/.test(location.search)) window.addEventListener('error', e => { const d = document.createElement('pre'); d.style.cssText = 'position:fixed;left:0;bottom:0;z-index:99;background:#b00020;color:#fff;margin:0;padding:8px;font-size:12px;max-width:100%;white-space:pre-wrap'; d.textContent = e.message + ' @ ' + (e.filename || '').split('/').pop() + ':' + e.lineno; document.body.appendChild(d); });
  try { start(); } catch (e) { console.error(e); if (/[?&]debug/.test(location.search)) { const d = document.createElement('pre'); d.style.cssText = 'position:fixed;left:0;top:60px;z-index:99;background:#b00020;color:#fff;padding:8px;white-space:pre-wrap'; d.textContent = e.stack; document.body.appendChild(d); } else throw e; }
})();
