/* Interacciones de la tarjeta digital. Todo ocurre en el navegador. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Aviso breve
  var toast = $('toast'), tt = 0;
  function say(msg) { if (!toast) return; toast.textContent = msg; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('on'); }, 2200); }
  function copy(text, ok) {
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { say(ok); }, function () { say(text); }); }
    else say(text);
  }

  // Copiar datos de contacto
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () { copy(b.getAttribute('data-copy'), 'Copiado'); });
  });

  // Compartir la tarjeta
  var sh = $('share');
  if (sh) sh.addEventListener('click', function () {
    var d = { title: 'Luciano Ortubé Flores · CERICE 360', text: 'Tarjeta digital de Luciano Ortubé Flores, CERICE 360', url: 'https://iudex.cerice360.com/' };
    if (navigator.share) navigator.share(d).catch(function () {});
    else copy(d.url, 'Enlace copiado');
  });

  // Código QR para compartir en persona
  var dlg = $('qr'), qb = $('qrbtn'), qx = $('qr-x');
  if (dlg && qb) {
    qb.addEventListener('click', function () { if (dlg.showModal) dlg.showModal(); else location.href = 'assets/qr.svg'; });
    if (qx) qx.addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  }

  // Aviso al guardar el contacto
  document.querySelectorAll('a[download]').forEach(function (a) {
    a.addEventListener('click', function () { say('Abre el archivo para guardar el contacto'); });
  });

  // Pestañas de áreas
  var tabs = [].slice.call(document.querySelectorAll('[role=tab]'));
  function pick(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      var p = $(x.getAttribute('aria-controls')); if (p) p.classList.toggle('on', on);
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t); });
    t.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); pick(tabs[next], true); }
    });
  });
  if (tabs.length) pick(tabs[0]);

  // Barra inferior: aparece cuando los botones principales salen de la pantalla
  var dock = $('dock'), act = $('actions');
  if (dock && act && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) {
      var show = !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
      dock.classList.toggle('show', show); dock.setAttribute('aria-hidden', !show);
      dock.querySelectorAll('a').forEach(function (a) { a.tabIndex = show ? 0 : -1; });
    }).observe(act);
  }

  // Inclinación 3D de la tarjeta con el puntero
  var hero = $('hero'), inn = hero && hero.querySelector('.hero-in');
  if (inn && !rm && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      inn.style.setProperty('--ry', ((x - 0.5) * 12).toFixed(2) + 'deg');
      inn.style.setProperty('--rx', ((0.5 - y) * 10).toFixed(2) + 'deg');
      inn.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      inn.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      inn.style.setProperty('--sh', '1');
    });
    hero.addEventListener('pointerleave', function () {
      inn.style.setProperty('--ry', '0deg'); inn.style.setProperty('--rx', '0deg'); inn.style.setProperty('--sh', '0');
    });
  } else if (inn && !rm && window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') {
    addEventListener('deviceorientation', function (e) {
      if (e.gamma == null) return;
      var gx = Math.max(-1, Math.min(1, e.gamma / 35)), gy = Math.max(-1, Math.min(1, (e.beta - 45) / 35));
      inn.style.setProperty('--ry', (gx * 9).toFixed(2) + 'deg');
      inn.style.setProperty('--rx', (-gy * 7).toFixed(2) + 'deg');
    }, { passive: true });
  }
})();
