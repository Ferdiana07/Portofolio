# Caesar Ferdiana Suwandi — Portfolio

Portofolio Caesar Ferdiana Suwandi dengan minat di cybersecurity, cloud, dan AI. Tampilan memakai panggung fullscreen, warna mineral, tekstur kanvas, dan kontrol taktil.

## Menjalankan

Node.js 20.9 atau lebih baru:

```bash
npm ci
npm run dev
```

Buka http://localhost:3000. Untuk pengujian produksi:

```bash
npm run lint
npm run test:motion
npm run test:puzzle
npm run build
npm run start
```

## Navigasi yang baru

- Desktop: scroll menghabiskan isi section terlebih dahulu. Gerakan berikutnya di ujung isi baru memindahkan satu section. Momentum trackpad tidak melompati beberapa section.
- HP/tablet (lebar maksimal 1024px atau pointer utama coarse): scroll hanya untuk isi. Pindah section lewat panah kanan bawah atau menu.
- Transisi iris, curtain dan arch berjalan 680ms, tanpa runway scroll panjang atau delay spring. Link menu yang melompati beberapa section langsung membuka tujuan.
- Reduced motion: perpindahan instan dan dekorasi/ketikan diam. Tanpa JavaScript: semua isi tetap tersedia sebagai dokumen linear.
- Menu pendek/landscape punya batas tinggi dan scroll sendiri. Fokus keyboard berpindah ke section setelah menu ditutup.

## Konten dan visual

- Data CV, profil, lima projek, skill, pengalaman dan sertifikasi: `src/data/portfolio.ts`.
- Warna tiap bab: `src/data/journey.ts`.
- Ikon tab browser: `src/app/icon.svg`, tulisan CFS krem di atas hijau tua, tanpa ketergantungan font. Fallback `favicon.ico` memuat ukuran 16/32/48/64px; ekspor ulang dengan `node scripts/generate-favicon.mjs` setelah mengedit SVG.
- Pose transisi: `src/lib/scene-transition.ts`; regresinya: `scripts/check-scene-transitions.mjs`.
- Hero menampilkan potret gouache dengan tatapan yang sudah menyatu dengan lukisannya. ImageGen memakai lukisan Caesar sebagai dasar dan foto studionya sebagai acuan mata. Hasilnya disimpan di `public/images/caesar-gouache-restored.webp`.
- `HeroPortrait.tsx` memisahkan iris lukisan dari kelopak. Mata mengikuti kursor di desktop dan melirik ke kiri, kanan, lalu tengah secara berulang di layar sentuh. Kepala dan bahu bernapas saat diam. Partikel halus bergerak di sekitar potret. Gerak, perpindahan bab, visibilitas tab, dan reduced motion mengontrol animasi.
- Tekstur panggung selain potret memakai SVG statis `public/images/canvas-weave.svg`.
- Enam bab lainnya masing-masing punya enam objek dan tujuh partikel dengan bentuk/gerak berbeda: kawanan burung, orbit/node, prisma, waypoint, bintang dan pos/pesawat kertas. HP menampilkan empat objek + empat partikel. Hanya motif aktif yang berjalan; tombol Gerak, tab tersembunyi dan reduced motion menghentikannya. Tidak ada loop JavaScript untuk dekorasi.
- Gerak objek/partikel dipercepat lagi sekitar 20% dari versi sebelumnya, tanpa menambah jumlah atau jarak lintasan. Kecepatan transisi antarbab tidak berubah.
- `cursor-ink.css` memakai dua kursor SVG lokal bertema kain (`canvas-cursor.svg` dan `canvas-cursor-action.svg`) untuk pointer presisi di seluruh situs. Kursor teks dan kontrol asli tetap tersedia di formulir.
- Header HP/tablet menempatkan musik dan hamburger dekat sisi kanan (12px atau safe-area perangkat), tetap bertarget sentuh 44px. Catalogue menyisakan inset tambahan untuk permukaan header.
- About me memakai bahasa personal dan animasi ketik “Cybersecurity / Cloud / AI”. Teks lengkap tetap tersedia untuk pembaca layar.
- Intro sekitar 3,9 detik, selesai otomatis tanpa tombol lewati, sekali per sesi. Anchor langsung, catalogue dan reduced motion melewatinya.
- Preview projek memakai perspektif, tombol, keyboard dan swipe. Catalogue `/projects` dibuka di tab baru, dengan filter, detail, logo TechStack, status deployment sebenarnya, dan screenshot `object-fit:contain`.
- Sertifikasi: pengantar tetap diam, daftar memiliki scroll tersendiri.
- Stylesheet utama ada di `globals.css` dan `immersive.css`. Hero memakai `portrait-hero.css` dan About me memakai `hello-scene.css`.
- Sistem visual: `DESIGN.md` + `.impeccable/design.json`.

Tidak ada tambahan WebGL, video background, library scroll, atau dependency runtime baru.

## Musik dan email

Musik lokal dari `public/music/3 Minute Timer with Relaxing Lofi Music.mp 3`: off saat awal, tanpa source/request sebelum opt-in, volume 18%, loop dan pause ketika tab tersembunyi. Tombol “Nyalakan musik” tetap ada; teks “Lofi untuk menemani” dihapus.

FormSubmit mengirim ke ferdianacaesar@gmail.com setelah pemilik menyelesaikan aktivasi layanan. Tes memakai respons simulasi untuk sukses/gagal, tidak mengirim email sungguhan.

## Audit dan referensi

Audit terbaru: `.impeccable/audit-2026-10-21.md`. Rincian pengujian: `.impeccable/verification.md`.
Observasi referensi: `.impeccable/motion-research.md`; referensi menjadi panduan, bukan sumber kode/aset yang disalin.

Remotion, Framer External Agent, TasteSkill dan REA adalah alat pengembangan, bukan dependency website. Logo Devicon di `public/icons` mengikuti `LICENSE-devicon.txt`.

Logo dekoratif memakai [React Icons](https://github.com/react-icons/react-icons) yang sudah terpasang: Simple Icons, Font Awesome 6 dan Remix Icon. SVG diimpor secara lokal, tanpa font ikon atau request CDN saat runtime; merek tetap milik pemiliknya dan tidak menyiratkan afiliasi.
