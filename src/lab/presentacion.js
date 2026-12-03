// Presentación "Crea tu propio Transformer". Flechas o espacio para avanzar, F para pantalla completa.
// Las demostraciones en vivo son el laboratorio dentro de un iframe, montado solo en su diapositiva.
import './data.js';
import './engine.js';
import './model.js';
import './concepts.js';
import './gallery.js';

const LAB = import.meta.env.BASE_URL.replace(/\/?$/, '/') + 'lab/';
(function () {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')], $ = id => document.getElementById(id);
  let cur = -1;
  document.querySelectorAll('canvas[data-concept]').forEach(cv => Concepts.mount(cv, cv.dataset.concept));
  try { Gallery.initHero($('cityCanvas')); } catch (e) { console.error(e); }

  function fitLive(el) { const f = el.firstChild; if (!f) return; const k = el.clientWidth / 1440; f.style.width = '1440px'; f.style.height = Math.round(el.clientHeight / k) + 'px'; f.style.transform = 'scale(' + k + ')'; }
  function go(i) {
    i = Math.max(0, Math.min(slides.length - 1, i)); if (i === cur) return; cur = i;
    slides.forEach((s, j) => s.classList.toggle('on', j === cur));
    $('prog').style.width = ((cur + 1) / slides.length * 100) + '%'; $('count').textContent = (cur + 1) + ' de ' + slides.length;
    $('bar').classList.toggle('dark', slides[cur].classList.contains('section'));
    // Las demostraciones en vivo solo existen mientras su diapositiva está en pantalla
    document.querySelectorAll('.live').forEach(el => {
      const on = el.closest('.slide') === slides[cur];
      if (on && !el.firstChild) { const f = document.createElement('iframe'); f.src = LAB + el.dataset.src; f.title = 'Demostración'; el.appendChild(f); fitLive(el); } else if (!on) el.innerHTML = '';
    });
    if (cur === 0) Gallery.showHero(); else Gallery.hideHero();
    history.replaceState(null, '', '#' + (cur + 1));
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { go(cur + 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { go(cur - 1); e.preventDefault(); }
    else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1);
    else if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); }
  });
  $('next').addEventListener('click', () => go(cur + 1)); $('prev').addEventListener('click', () => go(cur - 1));
  window.addEventListener('resize', () => document.querySelectorAll('.live').forEach(fitLive));
  // Si se pulsa una torre de la portada, se abre su ficha en la aplicación
  window.addEventListener('hashchange', () => { if (location.hash.indexOf('#/') === 0) location.href = LAB + location.hash; });

  // Animación del entrenamiento: el error baja a medida que se ajustan los parámetros
  (function () {
    const cv = $('trainCanvas'), g = cv.getContext('2d');
    const loss = x => 0.12 + 0.8 * Math.exp(-3.4 * x) + 0.035 * Math.sin(x * 46) * Math.exp(-1.5 * x);
    function draw(ts) {
      requestAnimationFrame(draw); if (!cv.offsetParent) return;
      const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), W = Math.round(r.width * d), H = Math.round(r.height * d);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const u = r.width / 100, fs = Math.max(11, u * 2.6); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, r.width, r.height);
      const x0 = u * 12, x1 = r.width - u * 8, y0 = r.height - u * 12, y1 = u * 12, X = x => x0 + (x1 - x0) * x, Y = v => y0 - (y0 - y1) * v;
      g.strokeStyle = '#d5d1c4'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y1); g.lineTo(x0, y0); g.lineTo(x1, y0); g.stroke();
      g.fillStyle = '#6b6a64'; g.font = fs + 'px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('pasos de entrenamiento', (x0 + x1) / 2, y0 + fs * 2);
      g.save(); g.translate(x0 - fs * 1.4, (y0 + y1) / 2); g.rotate(-Math.PI / 2); g.fillText('error al predecir', 0, 0); g.restore();
      const p = (ts / 1000 % 7) / 5.5, pp = Math.min(1, p);
      g.strokeStyle = '#e6e3d8'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 200; i++) { const x = i / 200; i ? g.lineTo(X(x), Y(loss(x))) : g.moveTo(X(x), Y(loss(x))); } g.stroke();
      g.strokeStyle = '#141413'; g.lineWidth = Math.max(2, u * 0.5); g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i <= 200 * pp; i++) { const x = i / 200; i ? g.lineTo(X(x), Y(loss(x))) : g.moveTo(X(x), Y(loss(x))); } g.stroke();
      g.fillStyle = '#d97757'; g.beginPath(); g.arc(X(pp), Y(loss(pp)), Math.max(5, u * 1.3), 0, 7); g.fill();
      g.fillStyle = '#141413'; g.textAlign = 'left'; g.font = '500 ' + fs * 1.5 + 'px Georgia, serif';
      g.fillText(pp < 0.12 ? 'Al principio responde al azar' : pp < 0.5 ? 'Aprende las palabras frecuentes' : pp < 0.85 ? 'Aprende gramática y hechos' : 'Escribe con sentido', x0 + u * 14, y1 + fs * 1.2);
    }
    requestAnimationFrame(draw);
  })();

  const h = parseInt(location.hash.slice(1), 10); go(h > 0 ? h - 1 : 0);
})();
