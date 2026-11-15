/* Fondo tridimensional: un valle de malla luminosa que avanza hacia el visitante,
   dibujado en un canvas 2D con proyección en perspectiva. Sin librerías. */
(function () {
  'use strict';
  var cv = document.getElementById('bg');
  if (!cv || !cv.getContext) return;
  var g = cv.getContext('2d');
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W = 0, H = 0, dpr = 1, cols = 0, rows = 0, lastW = 0, lastH = 0;
  var px = 0, py = 0, tx = 0, ty = 0, run = false, raf = 0, parts = [];
  var DZ = 0.9, Z0 = 1.3, XW = 17, CAM = 2.4, SPEED = 1.1;

  function size(force) {
    var w = innerWidth, h = innerHeight;
    // En celulares la barra del navegador cambia el alto al desplazar: se ignoran cambios pequeños
    if (!force && w === lastW && Math.abs(h - lastH) < 140) return;
    lastW = w; lastH = h;
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.width = Math.round(w * dpr);
    H = cv.height = Math.round(h * dpr);
    cols = w < 700 ? 27 : 45;
    rows = w < 700 ? 24 : 32;
    parts = [];
    for (var i = 0; i < (w < 700 ? 26 : 46); i++) {
      parts.push({ x: (Math.random() * 2 - 1) * XW, y: 0.6 + Math.random() * 7, z: Z0 + Math.random() * rows * DZ, c: i % 5 === 0 ? 1 : i % 7 === 0 ? 2 : 0, s: 0.5 + Math.random() });
    }
  }

  function height(x, wz, t) {
    var edge = x / XW;
    return Math.sin(x * 0.5 + wz * 0.33 + t * 0.12) * 0.55 + Math.sin(x * 0.21 - wz * 0.47 + 1.3) * 0.5 + edge * edge * 3.1;
  }

  function draw(ms) {
    var t = ms / 1000;
    px += (tx - px) * 0.05; py += (ty - py) * 0.05;
    g.clearRect(0, 0, W, H);
    var f = H * 0.95, cx = W / 2, sc = Math.min(1.5, (window.pageYOffset || 0) / (innerHeight || 1));
    var y0 = H * (0.4 - sc * 0.05 + py * 0.03), camX = px * 2.2;
    var scroll = t * SPEED, k = Math.floor(scroll / DZ), off = scroll - k * DZ, zmax = Z0 + rows * DZ;
    var prev = null, j, i;
    g.lineWidth = Math.max(1, dpr * 0.9);
    for (j = rows - 1; j >= 0; j--) {
      var z = Z0 + j * DZ - off;
      if (z < 0.35) continue;
      var row = new Array(cols), wz = (j + k) * DZ;
      for (i = 0; i < cols; i++) {
        var x = (i / (cols - 1) - 0.5) * 2 * XW, y = height(x, wz, t);
        row[i] = [cx + (x - camX) * f / z, y0 + (CAM - y) * f / z];
      }
      var a = Math.pow(Math.max(0, 1 - z / zmax), 1.3) * Math.min(1, (z - 0.35) / 1.2);
      g.beginPath();
      g.moveTo(row[0][0], row[0][1]);
      for (i = 1; i < cols; i++) g.lineTo(row[i][0], row[i][1]);
      if (prev) for (i = 0; i < cols; i++) { g.moveTo(prev[i][0], prev[i][1]); g.lineTo(row[i][0], row[i][1]); }
      g.strokeStyle = 'rgba(255,122,0,' + (a * 0.42).toFixed(3) + ')';
      g.stroke();
      var ds = Math.max(1.2, f / z * 0.02);
      for (i = 0; i < cols; i++) {
        var id = i * 3 + (j + k) * 5;
        if (id % 11 === 0) { g.fillStyle = 'rgba(140,198,63,' + Math.min(1, a * 1.6).toFixed(3) + ')'; g.fillRect(row[i][0] - ds, row[i][1] - ds, ds * 2, ds * 2); }
        else if (id % 4 === 0) { g.fillStyle = 'rgba(255,170,90,' + (a * 0.9).toFixed(3) + ')'; g.fillRect(row[i][0] - ds / 2, row[i][1] - ds / 2, ds, ds); }
      }
      prev = row;
    }
    // Partículas flotantes con profundidad
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      var pz = Z0 + ((p.z - Z0 - scroll * 0.6) % (rows * DZ) + rows * DZ) % (rows * DZ);
      var py2 = 0.6 + ((p.y + t * 0.12 * p.s) % 7);
      var sx = cx + (p.x - camX) * f / pz, sy = y0 + (CAM - py2 - 2.2) * f / pz;
      var pa = Math.pow(Math.max(0, 1 - pz / zmax), 1.1) * Math.min(1, (pz - Z0) / 2) * 0.85;
      if (pa <= 0.01) continue;
      g.beginPath();
      g.arc(sx, sy, Math.min(3.2 * dpr, Math.max(0.8, f / pz * 0.028 * p.s)), 0, 6.2832);
      g.fillStyle = (p.c === 1 ? 'rgba(255,122,0,' : p.c === 2 ? 'rgba(140,198,63,' : 'rgba(255,255,255,') + pa.toFixed(3) + ')';
      g.fill();
    }
  }

  function loop(ms) { if (!run) return; draw(ms); raf = requestAnimationFrame(loop); }
  function start() { if (rm || run || document.hidden) return; run = true; raf = requestAnimationFrame(loop); }
  function stop() { run = false; cancelAnimationFrame(raf); }

  size(true); draw(rm ? 4000 : performance.now());
  addEventListener('resize', function () { size(false); if (!run) draw(4000); });
  addEventListener('orientationchange', function () { setTimeout(function () { size(true); }, 250); });
  document.addEventListener('visibilitychange', function () { document.hidden ? stop() : start(); });
  if (!rm) {
    addEventListener('pointermove', function (e) { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5; }, { passive: true });
    // En Android el giroscopio mueve la cámara; en iOS requiere permiso y no se solicita
    if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') {
      addEventListener('deviceorientation', function (e) {
        if (e.gamma == null) return;
        tx = Math.max(-0.5, Math.min(0.5, e.gamma / 60)); ty = Math.max(-0.5, Math.min(0.5, (e.beta - 45) / 60));
      }, { passive: true });
    }
  }
  start();
})();
