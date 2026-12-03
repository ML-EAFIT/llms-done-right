/* Enrutado por hash, ventana de conceptos y avisos. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const VIEWS = ['crear', 'galeria'];
  let modalMount = null, toastT = 0;

  const App = window.App = {
    current: '',
    toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2600); },
    openConcept(id) {
      const c = Concepts.BY[id]; if (!c) return;
      $('modalTag').textContent = c.tag; $('modalTitle').textContent = c.title; $('modalText').innerHTML = '<p><b>' + c.lead + '</b></p>' + c.body;
      $('modalCta').innerHTML = App.current === 'crear' ? '<button class="btn primary" id="modalOk">Entendido</button>' : '<a class="btn primary" href="#/crear" id="modalGo">Probarlo en el constructor</a>';
      $('modal').hidden = false;
      if (modalMount) Concepts.unmount(modalMount);
      const old = $('modalCanvas'), cv = old.cloneNode(false); old.parentNode.replaceChild(cv, old); // descarta los escuchadores anteriores
      modalMount = Concepts.mount(cv, id);
    },
    closeModal() { $('modal').hidden = true; if (modalMount) { Concepts.unmount(modalMount); modalMount = null; } }
  };

  function parse() {
    const h = location.hash.replace(/^#\/?/, ''), i = h.indexOf('?'), name = (i < 0 ? h : h.slice(0, i)) || 'galeria', q = {};
    if (i >= 0) h.slice(i + 1).split('&').forEach(kv => { const j = kv.indexOf('='); if (j > 0) q[kv.slice(0, j)] = decodeURIComponent(kv.slice(j + 1)); });
    // La portada del laboratorio es la ciudad. La portada general es la del curso.
    return { name: VIEWS.indexOf(name) >= 0 ? name : 'galeria', q };
  }
  function route() {
    const r = parse(), changed = r.name !== App.current;
    if (changed) {
      App.closeModal();
      VIEWS.forEach(v => { $('v-' + v).hidden = v !== r.name; });
      [...$('nav').children].forEach(a => a.classList.toggle('on', a.dataset.v === r.name));
      if (App.current === 'crear') Builder.hide(); if (App.current === 'galeria') Gallery.hide();
      App.current = r.name; window.scrollTo(0, 0);
    }
    if (r.name === 'crear') Builder.show(r.q); else if (r.name === 'galeria') Gallery.show(r.q);
  }

  function start() {
    Gallery.init(); Builder.init();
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
