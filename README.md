# Portofolio Michael Gamaliel Bellarmino

Situs portofolio statis. Tidak butuh server, tidak butuh install apa pun.

## Cara membuka

**Paling gampang:** klik dua kali `index.html`.

**Di VS Code (disarankan):**
1. Buka folder ini: `File` → `Open Folder` → pilih `D:\portofolio-web`
2. Pasang ekstensi **Live Server** kalau belum ada
3. Klik kanan `index.html` → `Open with Live Server`

Live Server dipakai supaya tombol **Simpan ke data.js** di panel update bisa menimpa file langsung.

## Cara memperbarui isi

Buka **`admin.html`** di browser. Semua isi situs bisa diubah dari situ:

| Tab | Isinya |
|---|---|
| Profil | Nama, headline, foto kartu ID, email, Instagram |
| Pendidikan | Riwayat sekolah dan kuliah |
| Pengalaman | Pengalaman kerja |
| Organisasi | Jabatan organisasi dan kepanitiaan |
| Karya | Hasil desain, poster, video |
| Proyek Web | Proyek pemrograman |
| Prestasi | Juara dan penghargaan |
| Sertifikat | Sertifikat pelatihan dan kegiatan |
| Keahlian | Software dan kemampuan |

Langkahnya:
1. Pilih tab, lalu tekan **+ Tambah** atau ikon pensil untuk mengubah
2. Seret tanda `⠿` untuk mengatur urutan
3. Tekan **Simpan ke data.js** di bagian bawah

Kalau browser tidak mengizinkan menimpa file, tekan **Unduh data.js**, lalu timpa file `data/data.js` dengan hasil unduhan.

> Draft otomatis tersimpan di browser, jadi kalau tab tertutup sebelum disimpan, isinya tidak hilang.

## Menambah gambar karya

Dua cara:

1. **Lewat panel:** di tab Karya, pilih file lewat tombol unggah. Gambar ditanam langsung ke `data.js`. Praktis, tapi ukuran file jadi besar. Maksimal sekitar 1,8 MB per gambar.
2. **Lewat folder (lebih rapi, disarankan untuk banyak gambar):**
   - Salin gambar ke `assets/karya/`
   - Di panel, tulis nama filenya di kotak teks, contoh: `assets/karya/poster-inacraft.png`

## Isi folder

```
portofolio-web/
├─ index.html        situs utama
├─ admin.html        panel update (lokal saja, jangan diunggah)
├─ css/
│  ├─ style.css      tampilan situs
│  └─ admin.css      tampilan panel
├─ js/
│  ├─ app.js         merender situs dari data.js
│  ├─ admin.js       panel update
│  └─ lanyard.js     animasi kartu ID yang menggantung
├─ data/
│  └─ data.js        SEMUA isi situs ada di sini
└─ assets/
   ├─ logo/          logo Melrose, SEMA FTI, Garuda Katolik, UAJY
   └─ karya/         taruh gambar karya di sini
```

Semua teks situs ada di `data/data.js`. File itu boleh diedit langsung di VS Code kalau lebih cepat.

## Catatan

- Mode terang dan gelap mengikuti pengaturan perangkat, dan bisa diganti lewat tombol di kanan atas.
- Kartu ID di halaman depan bisa diseret dengan mouse.
- Foto profil masih kosong, jadi kartu ID menampilkan inisial. Tambahkan lewat tab Profil.
- Nomor HP dan alamat rumah sengaja tidak ditampilkan karena situs ini bisa dibagikan ke umum.

## Menerbitkan ke internet

**Panel update (`admin.html`) jangan ikut diunggah.** Panel tidak punya login, jadi
kalau terunggah, siapa pun yang tahu alamatnya bisa membuka tampilannya. Panel hanya
menyimpan ke komputer yang membukanya, jadi pengunjung tidak bisa mengubah situsmu,
tetapi tidak ada alasan untuk memperlihatkannya.

Berkas yang JANGAN diunggah:

```
admin.html
js/admin.js
js/admin-guard.js
css/admin.css
```

- **GitHub / Vercel:** `.gitignore` dan `.vercelignore` sudah mengecualikan berkas di atas.
- **Netlify, Cloudflare Pages, atau unggah manual:** hapus berkas di atas dari folder
  yang diunggah. `_redirects` memberi lapisan cadangan (jawaban 404).
- Alur kerja: ubah isi lewat panel di komputer, simpan ke `data/data.js`, lalu unggah
  ulang folder tanpa berkas panel.
- Kalau suatu hari butuh panel online, jangan buat sendiri tanpa server. Pakai
  perlindungan dari hosting (Cloudflare Access, atau password dari Netlify/Vercel).

### Perlindungan yang sudah ada

- **CSP** di setiap halaman (`<meta>`): skrip hanya dari situs sendiri, tidak ada
  skrip inline. Itu juga menahan XSS kalau suatu hari ada teks yang lolos.
- **`_headers` / `vercel.json`:** HSTS, `X-Frame-Options` dan `frame-ancestors`
  (anti-clickjacking), `nosniff`, Referrer-Policy, Permissions-Policy.
  GitHub Pages tidak mendukung header khusus, jadi hanya CSP `<meta>` yang berlaku di sana.
- Semua teks dari `data.js` di-escape sebelum ditampilkan; tautan dari data hanya
  boleh `https://`, `http://`, `mailto:`, atau berkas lokal.
- Tautan keluar memakai `rel="noopener noreferrer"`.
- Tidak ada cookie, login, database, atau API di situs publik, jadi SQL injection,
  CSRF, dan pembajakan sesi tidak berlaku. Tidak ada rahasia di dalam kode.
- Pakai HTTPS (Netlify, Vercel, GitHub Pages, dan Cloudflare Pages menyediakannya gratis).

Nomor HP dan alamat rumah sengaja tidak ditampilkan. Isi `data/data.js` dan semua
gambar di `assets/` bisa dilihat siapa pun, jadi periksa sertifikat dan foto sebelum diunggah.

## Video promosi

Folder `Video Web Portofolio/` berisi video perkenalan situs (1080p, 60 fps, efek suara tanpa lagu).
Folder ini bukan bagian situs: sudah dikecualikan dari unggahan lewat `.gitignore` dan `.vercelignore`
karena ukurannya besar. Unggah videonya langsung ke TikTok, Instagram, atau YouTube.

## Panel update: isian yang tersedia

- **Karya:** judul, klien, jenis (menentukan kategori), tahun, catatan, gambar, video (`assets/video/...mp4`),
  sampul video, tautan Instagram, dan sub-judul kelompok. Ukuran gambar atau video dicatat otomatis saat disimpan.
- **Reels, Postingan:** satu entri per akun Instagram, tautan satu per baris. Reel dan postingan dipisah otomatis.
- **Sertifikat:** kotak centang untuk ikut tampil di halaman Organisasi.
- Draft yang dibuat dari versi `data.js` lama dibuang otomatis, supaya tidak menimpa isi terbaru.
