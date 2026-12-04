(function () {
  "use strict";

  var D = window.PORTO_DATA || {};
  /* halaman ini dipakai bersama (index & karya): elemen yang tidak ada diganti elemen kosong supaya tidak error */
  var $ = function (s, r) { return (r || document).querySelector(s) || document.createElement("div"); };
  var el = function (t, c, h) {
    var n = document.createElement(t);
    if (c) n.className = c;
    if (h != null) n.innerHTML = h;
    return n;
  };
  /* selalu lolos sebagai teks, jangan HTML mentah */
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function has(v) { return v != null && String(v).trim() !== ""; }
  /* hanya tautan http(s), mailto, dan berkas lokal yang boleh jadi href (blokir javascript: dan data:) */
  function safeUrl(u) { u = String(u == null ? "" : u).trim(); return /^(https?:\/\/|mailto:|assets\/|#)/i.test(u) ? u : ""; }
  function safeEmail(e) { e = String(e == null ? "" : e).trim(); return /^[^\s@<>"'&]+@[^\s@<>"'&]+\.[^\s@<>"'&]+$/.test(e) ? e : ""; }
  function handle(h) { return encodeURIComponent(String(h == null ? "" : h).trim().replace(/^@/, "")); }

  /* ---------------- tema ---------------- */
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("porto-theme");
    if (saved === "dark" || saved === "light") root.setAttribute("data-theme", saved);
  } catch (e) {}
  $("#themeBtn").addEventListener("click", function () {
    var dark = getComputedStyle(root).getPropertyValue("color-scheme").trim() === "dark";
    var next = dark ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("porto-theme", next); } catch (e) {}
    /* cadangan: window.name ikut terbawa antar halaman di tab yang sama, juga saat dibuka lewat file:// */
    window.name = (window.name || "").replace(/porto-theme=(dark|light);?/, "") + "porto-theme=" + next + ";";
  });

  /* ---------------- loader ---------------- */
  (function loader() {
    var box = $("#loader"), num = $("#pctNum"), bar = $("#pctBar");
    if (!box) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var sudah = /porto-loaded/.test(window.name); try { sudah = sudah || !!sessionStorage.getItem("porto-loaded"); sessionStorage.setItem("porto-loaded", "1"); } catch (e) {}
    if (!sudah) window.name = (window.name || "") + "porto-loaded;";
    if (reduce || sudah) { box.classList.add("done"); return; }
    var p = 0;
    var t = setInterval(function () {
      p += Math.random() * 30 + 22;
      if (p >= 100) { p = 100; clearInterval(t); setTimeout(function () { box.classList.add("done"); }, 120); }
      num.textContent = Math.floor(p);
      bar.style.width = p + "%";
    }, 70);
    setTimeout(function () { clearInterval(t); box.classList.add("done"); }, 1200);
  })();

  /* ---------------- starfield ---------------- */
  (function stars() {
    var cv = $("#stars"); if (!cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var ctx = cv.getContext("2d"), pts = [], raf = 0, w = 0, h = 0;
    function size() {
      w = cv.width = window.innerWidth; h = cv.height = window.innerHeight;
      pts = [];
      var n = Math.min(150, Math.round(w * h / 11000));
      for (var i = 0; i < n; i++) {
        pts.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.3 + .3, a: Math.random(), s: Math.random() * .014 + .004 });
      }
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        p.a += p.s; if (p.a > 1 || p.a < 0) p.s *= -1;
        ctx.globalAlpha = Math.max(.05, Math.min(.9, p.a));
        ctx.fillStyle = i % 9 === 0 ? "#8fa8ff" : "#ffffff";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    }
    size(); draw();
    window.addEventListener("resize", size);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(draw);
    });
  })();

  /* ---------------- hero ---------------- */
  var P = D.profil || {};
  /* status "Terbuka untuk bekerja": tampil hanya bila saklarnya aktif di panel admin (statusAktif) */
  var statusOn = P.statusAktif === true && has(P.status);
  var stEl = document.querySelector(".hero .status");
  if (stEl) { if (statusOn) $("#heroStatus").textContent = P.status; else stEl.style.display = "none"; }
  $("#heroNama").textContent = (P.nama || "").split(" ")[0] || "Michael";
  $("#heroRole").textContent = P.headline || "";
  $("#heroIntro").textContent = (P.bio && P.bio[0]) || "";
  if (safeEmail(P.email)) $("#heroMail").href = "mailto:" + safeEmail(P.email);
  $("#footName").textContent = "© " + new Date().getFullYear() + " " + (P.nama || "");
  document.title = (P.nama || "Portofolio") + " — Portofolio";

  /* kartu ID */
  $("#idNama").textContent = P.nama || "";
  $("#idPeran").textContent = P.kartuPeran || "";
  $("#idBadge").textContent = P.kartuBadge || "";
  $("#idTop").textContent = P.kartuBadge || "ID";
  $("#strapText").textContent = ((P.nama || "") + " · PORTOFOLIO · ").toUpperCase();
  if (has(P.foto)) {
    $("#idPhoto").innerHTML = '<img src="' + esc(P.foto) + '" alt="Foto ' + esc(P.nama) + '">';
  } else {
    var ini = (P.nama || "M").split(/\s+/).map(function (x) { return x[0]; }).join("").slice(0, 3).toUpperCase();
    $("#idPhoto").innerHTML = "<span>" + esc(ini) + "</span>";
  }

  /* total karya = isi halaman Karya (desain, video, dan konten Instagram) + halaman Proyek Web */
  function totalKarya() {
    var ig = 0;
    (D.instagram || []).forEach(function (g) {
      ((g && g.tautan) || []).forEach(function (u) {
        if (/^https:\/\/www\.instagram\.com\/(reel|p)\/[A-Za-z0-9_-]+/.test(String(u).trim())) ig++;
      });
    });
    return (D.karya || []).length + ig + (D.proyekWeb || []).length;
  }

  /* angka ringkas */
  var stats = [
    [(D.pengalaman || []).length + (D.organisasi || []).length, "Peran"],
    [totalKarya(), "Karya"],
    [(D.sertifikat || []).length, "Sertifikat"],
    [(D.prestasi || []).length, "Prestasi"]
  ];
  /* insight media sosial: pernyataan umum untuk semua akun yang dikelola, tanpa menyebut akun */
  if (has(P.insight)) stats.push([P.insight, "Insight / akun"]);
  $("#heroStats").innerHTML = stats.map(function (s) {
    return "<div><b>" + s[0] + "</b><span>" + s[1] + "</span></div>";
  }).join("");

  /* angka menghitung naik dari 0 tiap halaman dibuka; "100K+" dihitung 0 sampai 100 lalu diberi akhiran */
  (function countUp() {
    var nodes = [].slice.call(document.querySelectorAll("#heroStats b"));
    if (!nodes.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var items = nodes.map(function (n) {
      var m = /^(\d+)(.*)$/.exec(n.textContent.trim());
      var it = { n: n, akhir: m ? +m[1] : null, sufiks: m ? m[2] : "", teks: n.textContent };
      n.style.minWidth = n.offsetWidth + "px";        /* kunci lebar supaya tata letak tidak bergeser */
      if (it.akhir !== null) n.textContent = "0" + it.sufiks;
      return it;
    });
    var DUR = 1500;
    function mulai() {
      var t0 = performance.now();
      /* pengaman: apa pun yang terjadi, angka akhir pasti tampil */
      setTimeout(function () { items.forEach(function (it) { it.n.textContent = it.teks; }); }, DUR + items.length * 90 + 400);
      function frame(t) {
        items.forEach(function (it, i) {
          if (it.akhir === null) return;
          var q = Math.min(1, Math.max(0, (t - t0 - i * 90) / DUR)), eq = 1 - Math.pow(1 - q, 3);
          it.n.textContent = Math.round(it.akhir * eq) + it.sufiks;
        });
        if (t - t0 < DUR + items.length * 90) requestAnimationFrame(frame);
        else items.forEach(function (it) { it.n.textContent = it.teks; });
      }
      requestAnimationFrame(frame);
    }
    /* tunggu layar loading selesai (bila ada) supaya animasinya terlihat */
    var box = document.getElementById("loader"), tunggu = 0;
    (function cek() {
      if (!box || box.classList.contains("done") || tunggu > 40) setTimeout(mulai, box && !box.classList.contains("done") ? 0 : 250);
      else { tunggu++; setTimeout(cek, 100); }
    })();
  })();

  /* ---------------- tentang ---------------- */
  $("#aboutText").innerHTML = (P.bio || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
  var kv = [
    ["Nama", P.nama], ["Panggilan", P.panggilan], ["Lokasi", P.lokasi],
    ["Pendidikan", (function () { var e = (D.pendidikan || [])[0]; return e ? (has(e.jenjang) ? e.jenjang + ", " : "") + (e.institusi || "").replace("Universitas Atma Jaya Yogyakarta", "UAJY") : ""; })()],
    ["Status", statusOn ? P.status : ""]
  ].filter(function (r) { return has(r[1]); });
  $("#aboutKv").innerHTML = kv.map(function (r) {
    return "<div><span>" + esc(r[0]) + "</span><b>" + esc(r[1]) + "</b></div>";
  }).join("");

  /* ---------------- helper kartu entri ---------------- */
  function logoChip(src, alt) {
    return has(src) ? '<div class="logo-chip"><img src="' + esc(src) + '" alt="' + esc(alt || "") + '" loading="lazy"></div>' : "";
  }
  function tagsHtml(arr) {
    if (!arr || !arr.length) return "";
    return '<div class="tags">' + arr.map(function (t) { return '<span class="tag">' + esc(t) + "</span>"; }).join("") + "</div>";
  }
  function poinHtml(arr) {
    if (!arr || !arr.length) return "";
    return "<ul>" + arr.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }
  function pillHtml(status) {
    if (!has(status)) return "";
    var on = /aktif|berjalan|sekarang/i.test(status);
    return '<span class="pill ' + (on ? "on" : "off") + '">' + esc(status) + "</span>";
  }
  function entryCard(i, when, title, where, desc, poin, tags, status, logo) {
    var n = el("article", "card entry");
    n.innerHTML =
      '<div class="no">' + pad(i + 1) + "</div>" +
      '<div class="head"><p class="when">' + esc(when) + "</p><h3>" + esc(title) + "</h3>" +
      (has(where) ? '<p class="where">' + esc(where) + "</p>" : "") + "</div>" +
      '<div class="aside">' + pillHtml(status) + logoChip(logo, where || title) + "</div>" +
      (has(desc) ? '<p class="desc">' + esc(desc) + "</p>" : "") +
      poinHtml(poin) + tagsHtml(tags);
    return n;
  }
  function fill(sel, items, builder, kosong) {
    var box = $(sel); if (!box) return;
    box.innerHTML = "";
    if (!items || !items.length) { box.innerHTML = '<p class="empty">' + esc(kosong) + "</p>"; return; }
    items.forEach(function (it, i) { box.appendChild(builder(it, i)); });
  }

  /* ---------------- pendidikan ---------------- */
  fill("#eduList", D.pendidikan, function (e, i) {
    return entryCard(i, e.tahun, e.institusi, e.jenjang, e.catatan, e.poin, null, e.status, e.logo);
  }, "Belum ada data pendidikan.");

  /* ---------------- pengalaman ---------------- */
  fill("#expList", D.pengalaman, function (e, i) {
    var where = e.tempat + (has(e.lokasi) ? " · " + e.lokasi : "");
    return entryCard(i, e.tahun + (has(e.jenis) ? " · " + e.jenis : ""), e.posisi, where, e.deskripsi, e.poin, e.tag, e.status, e.logo);
  }, "Belum ada pengalaman kerja.");

  /* ---------------- organisasi ---------------- */
  fill("#orgList", D.organisasi, function (e, i) {
    return entryCard(i, e.tahun, e.posisi, e.tempat, e.deskripsi, e.poin, e.tag, e.status, e.logo);
  }, "Belum ada organisasi.");

  /* ---------------- karya ---------------- */
  /* video: putar otomatis (tanpa suara, berulang) hanya saat terlihat; klik untuk memutar dengan suara */
  var kurangGerak = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var vio = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (!v.getAttribute("src")) v.src = v.getAttribute("data-src");
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      } else { v.pause(); }
    });
  }, { rootMargin: "120px 0px", threshold: 0.25 }) : null;

  var BAGIAN = [
    { nama: "Desain Template Live Report", cls: "tall", cocok: function (k) { return k.jenis === "Template"; } },
    { nama: "Desain Poster", cls: "", cocok: function (k) { return k.jenis === "Poster"; } },
    { nama: "Desain Template Feed", cls: "", cocok: function (k) { return k.jenis === "Feed" || /^Template Feed/i.test(k.judul || ""); } },
    { nama: "Desain Header", cls: "banner", cocok: function (k) { return k.jenis === "Header"; } },
    { nama: "Desain Banner", cls: "", cocok: function (k) { return k.jenis === "Banner"; } },
    { nama: "Desain Logo", cls: "square", cocok: function (k) { return k.jenis === "Logo"; } },
    { nama: "Desain ID Card & Lanyard", cls: "", cocok: function (k) { return k.jenis === "ID Card"; } },
    { nama: "Desain Sampul Buku Panduan", cls: "", cocok: function (k) { return k.jenis === "Sampul"; } },
    { nama: "Bumper", cls: "tall", cocok: function (k) { return k.jenis === "Bumper" || k.jenis === "Video Sertijab" || /bumper/i.test(k.judul || ""); } },
    { nama: "After Movie & Teaser", cls: "video", cocok: function (k) { return k.jenis === "Video"; } },
    { nama: "Video Open Recruitment KSP", cls: "video", cocok: function (k) { return k.jenis === "Video KSP"; } },
    { nama: "Karya Juara", cls: "", cocok: function (k) { return k.jenis === "Juara"; } },
    { nama: "Penugasan Kepramukaan", cls: "", cocok: function (k) { return k.jenis === "Penugasan"; } },
    { nama: "Karya Lain", cls: "", cocok: function () { return true; } }
  ];
  var SLUG = ["live-report", "poster", "template-feed", "header", "banner", "logo", "id-card", "sampul", "bumper", "after-movie-teaser", "oprec-ksp", "juara", "penugasan", "lain"];
  /* reels yang videonya ada di situs masuk ke kategori "Reels, Postingan" menurut akunnya */
  var AKUN = ["Melrose Leather", "Campus Ministry UAJY", "Sema FTI UAJY", "KSP UAJY", "Garuda Katolik UAJY", "Sparkfest #14", "Lain Lain"];
  var KLIEN_AKUN = { "melrose leather": "Melrose Leather", "campus ministry uajy": "Campus Ministry UAJY", "sema fti uajy": "Sema FTI UAJY", "ksp uajy": "KSP UAJY", "garuda katolik uajy": "Garuda Katolik UAJY" };
  function akunDari(k) { return KLIEN_AKUN[String(k.klien || "").trim().toLowerCase()] || "Lain Lain"; }
  var semuaKarya = D.karya || [];
  function reelLokal(k) { return k.jenis === "Reels" && has(k.video); }
  var reelsLokal = semuaKarya.filter(reelLokal);
  var sisa = semuaKarya.filter(function (k) { return !reelLokal(k); }), grid = document.getElementById("karyaGrid");
  var groups = BAGIAN.map(function (b, i) {
    var isi = sisa.filter(b.cocok); sisa = sisa.filter(function (k) { return !b.cocok(k); });
    return { slug: SLUG[i], nama: b.nama, cls: b.cls, isi: isi };
  }).filter(function (g) { return g.isi.length; });

  /* Reels, Postingan: per akun Instagram, dibagi Postingan dan Reels */
  var IG = (D.instagram || []).filter(function (g) { return g && g.tautan && g.tautan.length; });
  var igAkun = [];
  (function () {
    var peta = {};
    function ambil(nama) {
      var key = String(nama || "Lain Lain").trim().toLowerCase();
      if (!peta[key]) { peta[key] = { nama: nama || "Lain Lain", posts: [], reels: [], lokal: [] }; igAkun.push(peta[key]); }
      return peta[key];
    }
    AKUN.forEach(function (n) { ambil(n); });
    IG.forEach(function (g) {
      var a = ambil(g.nama);
      g.tautan.map(igInfo).filter(Boolean).forEach(function (x) { (x.tipe === "post" ? a.posts : a.reels).push(x); });
    });
    reelsLokal.forEach(function (k) { ambil(akunDari(k)).lokal.push(k); });
  })();
  var igTotal = igAkun.reduce(function (n, a) { return n + a.posts.length + a.reels.length + a.lokal.length; }, 0);
  if (igTotal) groups.push({ slug: "instagram", nama: "Reels, Postingan", ig: true, isi: new Array(igTotal), satuan: "konten" });

  function igInfo(u) {
    var m = /^https:\/\/www\.instagram\.com\/(reel|p)\/([A-Za-z0-9_-]+)\/?(?:\?.*)?$/.exec(String(u == null ? "" : u).trim());
    if (!m) return null;
    return { tipe: m[1] === "p" ? "post" : "reel", jalur: m[1], kode: m[2], url: "https://www.instagram.com/" + m[1] + "/" + m[2] + "/" };
  }
  function igCard(x, n) {
    var reel = x.tipe === "reel";
    var a = el("a", "karya ig " + x.tipe);
    a.href = x.url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.innerHTML =
      '<div class="thumb"><span class="ph"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' + (reel ? "REEL" : "POST") + "</span></div>" +
      '<div class="meta"><div class="k">' + (reel ? "Reel" : "Postingan") + "</div><h3>" + (reel ? "Reel " : "Post ") + pad(n) + "</h3></div>";
    a.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault(); igOpen(x);
    });
    return a;
  }
  /* pemutar Instagram dimuat hanya saat kartunya diklik */
  function igOpen(x) {
    var o = el("div", "lightbox ig-box");
    var fr = el("div", "ig-frame " + x.tipe);
    var f = document.createElement("iframe");
    f.src = "https://www.instagram.com/" + x.jalur + "/" + x.kode + "/embed/";
    f.title = "Konten Instagram";
    f.setAttribute("allowfullscreen", "");
    f.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-presentation");
    fr.appendChild(f); o.appendChild(fr);
    var open = el("a", "btn btn-ghost ig-open", "Buka di Instagram");
    open.href = x.url; open.target = "_blank"; open.rel = "noopener noreferrer";
    o.appendChild(open);
    var cb = el("button", "", "&times;"); cb.type = "button"; cb.setAttribute("aria-label", "Tutup"); o.appendChild(cb);
    function close() { o.remove(); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); }
    o.addEventListener("click", function (e) { if (e.target === o || e.target === cb) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(o);
  }
  function renderIg(box) {
    igAkun.forEach(function (a) {
      var nReels = a.reels.length + a.lokal.length;
      if (!a.posts.length && !nReels) return;
      var h = el("h3", "karya-sub"); h.textContent = a.nama; box.appendChild(h);
      if (a.posts.length) {
        var lp = el("p", "ig-lbl"); lp.textContent = "Postingan · " + a.posts.length; box.appendChild(lp);
        var gp = el("div", "karya-grid ig-post"); box.appendChild(gp);
        a.posts.forEach(function (x, i) { gp.appendChild(igCard(x, i + 1)); });
      }
      if (nReels) {
        var lr = el("p", "ig-lbl"); lr.textContent = "Reels · " + nReels; box.appendChild(lr);
        function tegak(k) { return +k.lebar > 0 && +k.tinggi > 0 ? k.lebar / k.tinggi < 0.9 : true; }
        var gr = el("div", "karya-grid ig-reel"); box.appendChild(gr);
        a.lokal.filter(tegak).forEach(function (k) { gr.appendChild(karyaCard(k)); });
        a.reels.forEach(function (x, i) { gr.appendChild(igCard(x, i + 1)); });
        var lain = a.lokal.filter(function (k) { return !tegak(k); }).map(function (k) { var c = {}; for (var p in k) c[p] = k[p]; c.kelompok = ""; return c; });
        if (lain.length) renderItems(box, lain, "");
      }
    });
  }

  if (grid && !groups.length) grid.innerHTML = '<p class="empty">Belum ada karya.</p>';
  else if (grid) {
    grid.innerHTML = ""; grid.className = "";
    var want = (location.search.match(/[?&]b=([^&]+)/) || [])[1];
    var cur = groups.filter(function (g) { return g.slug === want; })[0];
    var lede = $("#karyaLede"), title = $("#karyaTitle");
    if (cur) {
      /* halaman satu kategori */
      title.textContent = cur.nama;
      lede.textContent = cur.isi.length + " " + (cur.satuan || "karya") +
        (cur.ig && has(P.insight) ? " · semua akun yang dikelola memiliki insight " + P.insight : "");
      document.title = cur.nama + " — Karya";
      var back = el("p", "karya-back", '<a class="btn btn-ghost" href="karya.html">&larr; Semua kategori</a>');
      back.style.marginBottom = "24px"; grid.appendChild(back);
      if (cur.ig) renderIg(grid);
      else {
        renderItems(grid, cur.isi, cur.cls);
      }
    } else {
      /* halaman daftar kategori */
      var hub = el("div", "kat-grid"); grid.appendChild(hub);
      /* kategori dengan karya terbanyak tampil paling atas (urutan semula dipertahankan bila jumlahnya sama) */
      groups.map(function (g, i) { return { g: g, i: i }; })
        .sort(function (a, b) { return b.g.isi.length - a.g.isi.length || a.i - b.i; })
        .forEach(function (o) {
        var g = o.g;
        var a = el("a", "card kat-card", "<h3>" + esc(g.nama) + "</h3><p>" + g.isi.length + " " + (g.satuan || "karya") + "</p><span>Buka &rarr;</span>");
        a.href = "karya.html?b=" + g.slug; hub.appendChild(a);
      });
    }
  }
  function videoOpen(k) {
    var o = el("div", "lightbox vid-box");
    var v = document.createElement("video");
    v.src = k.video; v.controls = true; v.loop = true; v.autoplay = true; v.playsInline = true;
    if (has(k.poster)) v.poster = k.poster;
    v.setAttribute("aria-label", k.judul || "Video");
    o.appendChild(v);
    var cb = el("button", "", "&times;"); cb.type = "button"; cb.setAttribute("aria-label", "Tutup"); o.appendChild(cb);
    function close() { v.pause(); o.remove(); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); }
    o.addEventListener("click", function (e) { if (e.target === o || e.target === cb) close(); });
    document.addEventListener("keydown", key);
    document.body.appendChild(o);
    var p = v.play(); if (p && p.catch) p.catch(function () {});
  }

  function karyaCard(k) {
    var n = el("article", "karya");
    var isLogo = has(k.gambar) && k.gambar.indexOf("/logo/") > -1;
    var adaVideo = has(k.video);
    var thumb;
    if (adaVideo) {
      thumb = '<video muted loop playsinline preload="none"' + (has(k.poster) ? ' poster="' + esc(k.poster) + '"' : "") +
        ' data-src="' + esc(k.video) + '" aria-label="' + esc(k.judul) + '"></video><span class="play" aria-hidden="true"></span>';
    } else if (has(k.gambar)) {
      thumb = '<img class="' + (isLogo ? "logo" : "") + '" src="' + esc(k.gambar) + '" alt="' + esc(k.judul) + '" loading="lazy">';
    } else if (igInfo(k.ig)) {
      /* hanya punya tautan Instagram: kartu bisa diputar lewat pemutar Instagram */
      thumb = '<span class="ph"><svg viewBox="0 0 24 24" aria-hidden="true" style="width:34px;height:34px;fill:#fff"><path d="M8 5v14l11-7z"/></svg>' + esc((k.jenis || "KARYA").toUpperCase()) + "</span>";
    } else {
      thumb = '<span class="ph">' + esc((k.jenis || "KARYA").toUpperCase()) + "</span>";
    }
    var igi = igInfo(k.ig);
    var ig = igi ? igi.url : "";
    n.innerHTML =
      '<div class="thumb">' + thumb + "</div>" +
      '<div class="meta"><div class="k">' + esc(k.klien || "") + "</div><h3>" + esc(k.judul) + "</h3>" +
      (has(k.catatan) ? "<p>" + esc(k.catatan) + "</p>" : "") +
      '<div class="row-b">' + (has(k.tahun) ? '<span class="badge">' + esc(k.tahun) + "</span>" : "") +
      (ig ? '<a class="ig-link" href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer">Instagram &#8599;</a>' : "") + "</div></div>";
    /* ukuran kartu mengikuti ukuran aslinya */
    var th = n.querySelector(".thumb");
    if (k.jenis === "Template") th.classList.add("tpl");   /* template live report: latar putih, bukan gradien */
    if (+k.lebar > 0 && +k.tinggi > 0) { th.style.aspectRatio = k.lebar + " / " + k.tinggi; n.classList.add("fit"); }
    if (adaVideo) {
      var v = n.querySelector("video");
      if (vio && !kurangGerak) vio.observe(v);
      th.classList.add("vid");
      th.tabIndex = 0; th.setAttribute("role", "button"); th.setAttribute("aria-label", "Putar " + (k.judul || "video"));
      th.addEventListener("click", function () { videoOpen(k); });
      th.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); videoOpen(k); } });
    } else if (has(k.gambar) && +k.lebar > 0) {
      th.classList.add("zoomable");
      th.addEventListener("click", function () { zoom(k.gambar, k.judul); });
    } else if (!has(k.gambar) && igi) {
      if (!(+k.lebar > 0)) th.style.aspectRatio = igi.tipe === "reel" ? "9 / 16" : "4 / 5";
      th.classList.add("vid");
      th.tabIndex = 0; th.setAttribute("role", "button"); th.setAttribute("aria-label", "Putar " + (k.judul || "konten Instagram"));
      th.addEventListener("click", function () { igOpen(igi); });
      th.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); igOpen(igi); } });
    }
    return n;
  }

  /* kelompokkan menurut orientasi supaya kartu rapi dan tidak terpotong */
  function renderItems(box, items, cls) {
    var tanpa = items.filter(function (k) { return !(+k.lebar > 0 && +k.tinggi > 0); });
    var punya = items.filter(function (k) { return +k.lebar > 0 && +k.tinggi > 0; });
    function ori(k) { var r = k.lebar / k.tinggi; return r < 0.9 ? "p" : (r > 1.15 ? "l" : "s"); }
    var urut = [["p", "ori-p"], ["s", "ori-s"], ["l", "ori-l"]];
    /* sub-judul per kelompok bila ada */
    /* bila kategori berisi beberapa klien, pisahkan dengan sub-judul klien supaya rapi */
    var klienSet = {}; punya.forEach(function (k) { if (has(k.klien)) klienSet[k.klien] = 1; });
    var banyakKlien = Object.keys(klienSet).length > 1;
    var kel = [], peta = {};
    punya.forEach(function (k) {
      var nm = k.kelompok || (banyakKlien ? (k.klien || "") : "");
      if (!(nm in peta)) { peta[nm] = []; kel.push(nm); }
      peta[nm].push(k);
    });
    kel.forEach(function (nm) {
      if (nm) { var h = el("h4", "karya-sub2"); h.textContent = nm; box.appendChild(h); }
      urut.forEach(function (u) {
        var isi = peta[nm].filter(function (k) { return ori(k) === u[0]; });
        if (!isi.length) return;
        var g = el("div", "karya-grid " + u[1]); box.appendChild(g);
        isi.forEach(function (k) { g.appendChild(karyaCard(k)); });
      });
    });
    if (tanpa.length) {
      var g0 = el("div", "karya-grid " + (cls || "")); box.appendChild(g0);
      tanpa.forEach(function (k) { g0.appendChild(karyaCard(k)); });
    }
  }

  /* ---------------- proyek web ---------------- */
  fill("#webGrid", D.proyekWeb, function (w) {
    var n = el("article", "card web");
    var vid = has(w.video)
      ? '<div class="web-media"><video muted loop playsinline preload="none"' + (has(w.poster) ? ' poster="' + esc(w.poster) + '"' : "") +
        ' data-src="' + esc(w.video) + '" aria-label="' + esc(w.judul) + '"></video><span class="play" aria-hidden="true"></span></div>'
      : "";
    n.innerHTML = vid +
      '<div class="k">' + esc(w.konteks || "") + (has(w.tahun) ? " · " + esc(w.tahun) : "") + "</div>" +
      "<h3>" + esc(w.judul) + "</h3>" +
      (has(w.deskripsi) ? "<p>" + esc(w.deskripsi) + "</p>" : "") +
      ((w.stack && w.stack.length) ? '<div class="stack">' + w.stack.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div>" : "") +
      (safeUrl(w.tautan) ? '<p style="margin-top:14px"><a class="btn btn-ghost" href="' + esc(safeUrl(w.tautan)) + '" target="_blank" rel="noopener noreferrer">Buka proyek</a></p>' : "");
    if (has(w.video)) {
      var mv = n.querySelector(".web-media");
      if (+w.lebar > 0 && +w.tinggi > 0) mv.style.aspectRatio = w.lebar + " / " + w.tinggi;
      if (vio && !kurangGerak) vio.observe(mv.querySelector("video"));
      mv.tabIndex = 0; mv.setAttribute("role", "button"); mv.setAttribute("aria-label", "Putar " + w.judul);
      mv.addEventListener("click", function () { videoOpen(w); });
      mv.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); videoOpen(w); } });
    }
    return n;
  }, "Belum ada proyek web.");

  /* ---------------- prestasi ---------------- */
  fill("#presList", D.prestasi, function (p) {
    var juara = /juara\s*1/i.test(p.judul || "");
    var n = el("article", "card pres");
    n.innerHTML =
      '<div class="medal' + (juara ? "" : " plain") + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5.5a1 1 0 0 0-1 1c0 2.2 1.5 3.7 3.7 4M16 6h2.5a1 1 0 0 1 1 1c0 2.2-1.5 3.7-3.7 4"/><path d="M12 13v3.5M9 20h6M10 16.5h4v3.5h-4z"/></svg></div>' +
      "<div><h3>" + esc(p.judul) + "</h3><p>" + esc(p.penyelenggara || "") +
      (has(p.detail) ? " · " + esc(p.detail) : "") + "</p></div>" +
      "<time>" + esc(p.tanggal || "") + "</time>";
    return n;
  }, "Belum ada prestasi.");

  /* gambar karya yang lebar (header, banner) jangan dipotong */
  [].slice.call(document.querySelectorAll(".karya-grid:not(.tall):not(.banner) .karya .thumb img:not(.logo)")).forEach(function (im) {
    function chk() { if (im.naturalWidth && (im.naturalWidth / im.naturalHeight > 1.25 || im.naturalWidth / im.naturalHeight < 0.7)) im.classList.add("wide"); }
    if (im.complete) chk(); else im.addEventListener("load", chk);
  });

  /* ---------------- pemisahan sertifikat ---------------- */
  /* sertifikat kepanitiaan, volunteer, dan organisasi tampil di Organisasi dan juga di Sertifikat */
  var KAT_ORG = ["Kepanitiaan & Volunteer", "Organisasi & Kepemimpinan"];
  var sertAll = D.sertifikat || [];
  /* ikut tampil di Organisasi: kategori organisasi/kepanitiaan, atau diberi tanda "organisasi" lewat panel */
  var sertOrg = sertAll.filter(function (c) { return KAT_ORG.indexOf(c.kategori) > -1 || c.organisasi === true; });
  /* halaman Sertifikat tetap menampilkan semuanya, termasuk yang juga tampil di Organisasi */
  var sertUmum = sertAll;

  function zoom(src, alt) {
    var o = document.createElement("div");
    o.className = "lightbox";
    o.innerHTML = '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '"><button type="button" aria-label="Tutup">&times;</button>';
    function close() { o.remove(); document.removeEventListener("keydown", key); }
    function key(e) { if (e.key === "Escape") close(); }
    o.addEventListener("click", close);
    document.addEventListener("keydown", key);
    document.body.appendChild(o);
  }

  /* kegiatan & volunteer (halaman Organisasi) */
  fill("#kegList", sertOrg, function (c) {
    var n = el("article", "keg");
    n.innerHTML =
      (has(c.gambar) ? '<button type="button" class="keg-img" aria-label="Perbesar sertifikat"><img src="' + esc(c.gambar) + '" alt="Sertifikat ' + esc(c.judul) + '" loading="lazy"></button>' : "") +
      '<div class="kat">' + esc(c.kategori || "") + "</div>" +
      "<h3>" + esc(c.judul) + "</h3>" +
      '<p class="pen">' + esc(c.penerbit || "") + "</p>" +
      "<time>" + esc(c.tanggal || "") + "</time>";
    if (has(c.gambar)) n.querySelector(".keg-img").addEventListener("click", function () { zoom(c.gambar, c.judul); });
    return n;
  }, "Belum ada kegiatan.");

  /* ---------------- sertifikat ---------------- */
  (function certs() {
    var list = sertUmum.slice(), track = $("#certTrack");
    if (!track) return;
    $("#certAll").textContent = pad(list.length);
    if (!list.length) { track.innerHTML = '<p class="empty" style="margin:0 20px">Belum ada sertifikat.</p>'; return; }

    /* yang ada gambar sertifikatnya tampil lebih dulu */
    list = list.filter(function (c) { return has(c.gambar); }).concat(list.filter(function (c) { return !has(c.gambar); }));

    list.forEach(function (c) {
      var n = el("article", "cert");
      n.innerHTML =
        (has(c.gambar) ? '<button type="button" class="cert-img" aria-label="Perbesar sertifikat"><img src="' + esc(c.gambar) + '" alt="Sertifikat ' + esc(c.judul) + '"></button>' : "") +
        '<div class="kat">' + esc(c.kategori || "Sertifikat") + "</div>" +
        "<h3>" + esc(c.judul) + "</h3>" +
        '<p class="pen">' + esc(c.penerbit || "") + "</p>" +
        "<time>" + esc(c.tanggal || "") + "</time>";
      if (has(c.gambar)) n.querySelector(".cert-img").addEventListener("click", function () { zoom(c.gambar, c.judul); });
      track.appendChild(n);
    });

    var cards = [].slice.call(track.children);
    var idx = 0;
    function mark() {
      var mid = track.scrollLeft + track.clientWidth / 2, best = 0, bd = Infinity;
      cards.forEach(function (c, i) {
        var cc = c.offsetLeft + c.offsetWidth / 2, d = Math.abs(cc - mid);
        if (d < bd) { bd = d; best = i; }
      });
      if (best !== idx || !track.dataset.init) {
        idx = best; track.dataset.init = "1";
        cards.forEach(function (c, i) { c.classList.toggle("mid", i === idx); });
        $("#certNow").textContent = pad(idx + 1);
      }
    }
    function go(i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      var c = cards[i];
      track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.offsetWidth) / 2, behavior: "smooth" });
    }
    var tick;
    track.addEventListener("scroll", function () { clearTimeout(tick); tick = setTimeout(mark, 60); }, { passive: true });
    $("#certPrev").addEventListener("click", function () { go(idx - 1); });
    $("#certNext").addEventListener("click", function () { go(idx + 1); });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    });

    /* seret dengan mouse (sentuhan sudah bisa digeser bawaan browser) */
    (function dragScroll() {
      var down = false, moved = false, sx = 0, sl = 0, id = null;
      track.addEventListener("pointerdown", function (e) {
        if (e.pointerType !== "mouse" || e.button !== 0) return;
        down = true; moved = false; sx = e.clientX; sl = track.scrollLeft; id = e.pointerId;
      });
      track.addEventListener("pointermove", function (e) {
        if (!down) return;
        var dx = e.clientX - sx;
        if (!moved && Math.abs(dx) > 5) {
          moved = true;
          track.classList.add("dragging");
          try { track.setPointerCapture(id); } catch (err) {}
        }
        if (moved) track.scrollLeft = sl - dx;
      });
      function end() {
        if (!down) return;
        down = false;
        if (moved) {
          track.classList.remove("dragging");
          mark(); go(idx);   /* rapat ke sertifikat terdekat */
        }
      }
      track.addEventListener("pointerup", end);
      track.addEventListener("pointercancel", end);
      /* setelah menyeret, jangan buka perbesar gambar */
      track.addEventListener("click", function (e) {
        if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; }
      }, true);
      /* gambar tidak ikut "terseret" sebagai berkas */
      track.addEventListener("dragstart", function (e) { e.preventDefault(); });
    })();
    window.addEventListener("resize", function () { track.dataset.init = ""; mark(); });
    function start() { track.scrollLeft = 0; track.dataset.init = ""; mark(); }
    requestAnimationFrame(start);
    window.addEventListener("load", start);
  })();

  /* ---------------- keahlian ---------------- */
  (function skills() {
    var box = $("#skillGrid"), k = D.keahlian || {};
    var keys = Object.keys(k);
    if (!keys.length) { box.innerHTML = '<p class="empty">Belum ada keahlian.</p>'; return; }
    box.innerHTML = keys.map(function (key) {
      return '<div class="card skill"><h3>' + esc(key) + "</h3><ul>" +
        (k[key] || []).map(function (v) { return "<li>" + esc(v) + "</li>"; }).join("") + "</ul></div>";
    }).join("");
  })();

  /* ---------------- kontak ---------------- */
  (function kontak() {
    var L = [];
    if (safeEmail(P.email)) L.push(['<svg viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3 7 9 6 9-6"/></svg>', "Email saya", "mailto:" + safeEmail(P.email), "btn-primary"]);
    if (has(P.instagram)) L.push(['<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1"/></svg>', "@" + P.instagram, "https://instagram.com/" + handle(P.instagram), "btn-ghost"]);
    if (has(P.tiktok)) L.push(['<svg viewBox="0 0 24 24"><path d="M14 4v9.6a3.4 3.4 0 1 1-2.6-3.3"/><path d="M14 4c.4 2.4 2.1 4.1 4.5 4.4"/></svg>', "@" + P.tiktok, "https://tiktok.com/@" + handle(P.tiktok), "btn-ghost"]);
    if (safeUrl(P.linkedin)) L.push(['<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 10.5V17M8 7.4v.1M12 17v-3.6c0-1.6 1-2.6 2.3-2.6 1.3 0 2.2.9 2.2 2.6V17"/></svg>', "LinkedIn", safeUrl(P.linkedin), "btn-ghost"]);
    $("#kontakLinks").innerHTML = L.map(function (x) {
      var ext = x[2].indexOf("mailto:") === 0 ? "" : ' target="_blank" rel="noopener noreferrer"';
      return '<a class="btn ' + x[3] + '" href="' + esc(x[2]) + '"' + ext + ">" + x[0] + esc(x[1]) + "</a>";
    }).join("");
    if (has(P.email)) $("#kontakMail").textContent = P.email;
  })();

  /* ---------------- nav: sticky + halaman aktif ---------------- */
  (function nav() {
    var bar = $("#nav"), links = [].slice.call(document.querySelectorAll("#navLinks a"));
    window.addEventListener("scroll", function () {
      bar.classList.toggle("stuck", window.scrollY > 8);
    }, { passive: true });
    var file = (location.pathname.split("/").pop() || "index.html");
    links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === file); });
  })();

  /* kartu ID digantung setelah data siap */
  if (window.initLanyard) window.initLanyard();
})();

/* ---------- animasi scroll: kartu muncul halus + bilah progres ---------- */
(function () {
  "use strict";
  var de = document.documentElement;
  if (!/\banim\b/.test(de.className) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var bar = document.createElement("div"); bar.id = "prog"; bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);
  var tick = false;
  function prog() {
    tick = false;
    var h = de.scrollHeight - window.innerHeight;
    bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ")";
  }
  window.addEventListener("scroll", function () { if (!tick) { tick = true; requestAnimationFrame(prog); } }, { passive: true });
  prog();

  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });

  var SEL = "h2.title,.lede,.about-text,.side-card,.entry,.web,.pres,.skill,.kat-card,.karya,.keg,.kontak,.ig-lbl,.karya-sub,.karya-sub2";
  function pasang(root) {
    [].forEach.call(root.querySelectorAll(SEL), function (n) {
      if (n.classList.contains("rv") || n.closest(".hero")) return;
      var sib = n.parentNode ? [].indexOf.call(n.parentNode.children, n) : 0;
      n.style.transitionDelay = Math.min(sib % 6, 5) * 60 + "ms";
      n.classList.add("rv"); io.observe(n);
    });
  }
  pasang(document);
  /* yang sudah tampil saat dibuka: beri waktu satu frame supaya transisinya terlihat */
  setTimeout(function () { [].forEach.call(document.querySelectorAll(".rv"), function (n) { var r = n.getBoundingClientRect(); if (r.top < window.innerHeight) n.classList.add("in"); }); }, 60);
})();
