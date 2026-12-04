/* boot.js: jalan di <head> sebelum halaman digambar.
   Dipisah dari HTML supaya CSP bisa melarang skrip inline (script-src 'self'). */
(function () {
  "use strict";
  var de = document.documentElement;
  de.className += " anim"; /* animasi hanya aktif bila JS jalan */

  /* anti clickjacking: situs ini tidak boleh dibungkus iframe di situs lain.
     Header frame-ancestors tidak bisa dipasang di hosting statis, jadi dijaga dari sini. */
  if (window.top !== window.self && location.protocol !== "file:") {
    try { window.top.location.href = window.self.location.href; }
    catch (e) { de.style.display = "none"; }
  }

  /* tema yang tersimpan; hanya nilai "dark" atau "light" yang diterima.
     window.name dibaca lebih dulu: nilainya selalu yang terbaru di tab ini, dan ikut terbawa antar halaman
     walau browser memisahkan penyimpanan tiap berkas (misalnya Firefox saat membuka file langsung).
     localStorage dipakai untuk tab baru. */
  var t = null;
  var m = /porto-theme=(dark|light)/.exec(window.name || "");
  if (m) t = m[1];
  if (!t) { try { t = localStorage.getItem("porto-theme"); } catch (e) {} }
  if (t === "dark" || t === "light") {
    de.setAttribute("data-theme", t);
    /* samakan kembali kedua penyimpanan supaya tidak ada nilai lama yang tertinggal */
    window.name = (window.name || "").replace(/porto-theme=(dark|light);?/, "") + "porto-theme=" + t + ";";
    try { localStorage.setItem("porto-theme", t); } catch (e) {}
  }

  /* layar loading hanya tampil sekali per sesi */
  var s = /porto-loaded/.test(window.name);
  try { s = s || !!sessionStorage.getItem("porto-loaded"); } catch (e) {}
  if (s) de.className += " skip-loader";
})();
