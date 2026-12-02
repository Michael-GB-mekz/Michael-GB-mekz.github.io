/* =========================================================
   lanyard.js — kartu ID menggantung pada tali elastis.
   Bisa diseret ke segala arah, lalu memantul dan berayun
   sampai berhenti sendiri.
   ========================================================= */
window.initLanyard = function () {
  "use strict";
  var box = document.getElementById("lanyard");
  var strap = document.getElementById("strap");
  var card = document.getElementById("idcard");
  if (!box || !strap || !card) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var L0 = 172;      /* panjang tali santai */
  var MAXS = 1.5;    /* regangan maksimal */
  var G = 0.9;       /* gravitasi */
  var DAMP = 0.945;  /* redaman udara */
  var STIFF = 0.5;   /* kekakuan tali */

  var px = 0, py = 0;            /* titik gantung */
  var bx = 0, by = L0;           /* ujung tali, tempat kartu digantung */
  var ox = 0, oy = L0;           /* posisi sebelumnya (verlet) */
  var ang = 0, angV = 0;         /* miring kartu */
  var drag = false, gdx = 0, gdy = 0, tx = 0, ty = 0;   /* tx,ty = tujuan dari kursor */
  var raf = 0, diam = 0, rect = null;

  function ukur() {
    rect = box.getBoundingClientRect();
    px = rect.width / 2;
    py = 0;
  }

  function gambar() {
    var dx = bx - px, dy = by - py;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var a = Math.atan2(dx, dy);
    strap.style.height = d + "px";
    strap.style.transform = "rotate(" + (-a) + "rad)";
    card.style.transform = "translate(" + (bx - px) + "px," + by + "px) rotate(" + (-a + ang) + "rad)";
  }

  function langkah() {
    if (!drag) {
      var vx = (bx - ox) * DAMP;
      var vy = (by - oy) * DAMP;
      ox = bx; oy = by;
      bx += vx;
      by += vy + G;
    } else {
      bx += (tx - bx) * 0.35;   /* ikuti kursor dengan halus, tidak melompat */
      by += (ty - by) * 0.35;
      ox += (bx - ox) * 0.3;
      oy += (by - oy) * 0.3;
    }

    /* tali menarik kembali ke panjang santai */
    var dx = bx - px, dy = by - py;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var panjang = Math.min(d, L0 * MAXS);
    var k = drag ? 0 : STIFF;   /* saat diseret, tali tidak menarik balik (itu yang bikin getar) */
    var beda = (panjang - L0) / d * k;
    bx -= dx * beda;
    by -= dy * beda;

    if (by < py + 24) { by = py + 24; oy = by; }

    /* kartu sedikit tertinggal, terasa berbobot */
    var mau = Math.max(-0.45, Math.min(0.45, (bx - ox) * 0.028));
    angV += (mau - ang) * 0.12;
    angV *= 0.8;
    ang += angV;

    gambar();

    var gerak = Math.abs(bx - ox) + Math.abs(by - oy) + Math.abs(d - L0) * 0.08;
    diam = (drag || gerak > 0.05) ? 0 : diam + 1;
    raf = (drag || diam < 30) ? requestAnimationFrame(langkah) : 0;
  }

  function bangun() { diam = 0; if (!raf) raf = requestAnimationFrame(langkah); }

  card.addEventListener("pointerdown", function (e) {
    ukur();
    drag = true;
    gdx = bx - (e.clientX - rect.left);
    gdy = by - (e.clientY - rect.top);
    tx = bx; ty = by;
    card.classList.add("dragging");
    if (card.setPointerCapture) card.setPointerCapture(e.pointerId);
    bangun();
    e.preventDefault();
  });

  window.addEventListener("pointermove", function (e) {
    if (!drag || !rect) return;
    tx = e.clientX - rect.left + gdx;
    ty = e.clientY - rect.top + gdy;
    var dx = tx - px, dy = ty - py;
    var d = Math.sqrt(dx * dx + dy * dy) || 1;
    var max = L0 * MAXS;
    if (d > max) { tx = px + dx / d * max; ty = py + dy / d * max; }
    if (ty < py + 24) ty = py + 24;
  });

  function lepas() {
    if (!drag) return;
    drag = false;
    card.classList.remove("dragging");
    bangun();
  }
  window.addEventListener("pointerup", lepas);
  window.addEventListener("pointercancel", lepas);
  window.addEventListener("resize", function () { ukur(); gambar(); });

  ukur();
  if (reduce) { bx = px; by = L0; gambar(); return; }

  bx = px - 24; by = L0 - 12;
  ox = px - 12; oy = L0 - 5;
  gambar();
  bangun();

  var last = window.scrollY, tick;
  window.addEventListener("scroll", function () {
    clearTimeout(tick);
    tick = setTimeout(function () {
      var d = window.scrollY - last; last = window.scrollY;
      if (!drag && Math.abs(d) > 30) { ox += Math.max(-8, Math.min(8, d * 0.06)); bangun(); }
    }, 40);
  }, { passive: true });
};
