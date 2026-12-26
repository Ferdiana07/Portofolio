# Portofolio Caesar Ferdiana Suwandi

Saya mahasiswa Informatika Universitas Diponegoro yang mendalami keamanan siber, cloud, dan AI. Di sini saya mengumpulkan projek yang saya bangun, pengalaman magang dan organisasi, serta catatan belajar saya.

Beranda mengikuti alur tujuh bab. Potret lukis di pembuka muncul kembali di bagian kontak. Di antaranya, galeri projek bergerak melewati hutan, jalur di peta kontur berakhir di bulan, lalu kamera kembali ke mata pada potret. Gerakan mengikuti guliran sehingga pengunjung bisa berhenti untuk membaca atau kembali ke bagian sebelumnya.

## Menjelajahi situs

| Tujuan | Isi |
| --- | --- |
| `/` | Perkenalan, CV, bidang minat, pendidikan, dan teknologi yang saya pakai |
| `/#projects` | Galeri projek pilihan. Pilih sebuah projek untuk melihat pratinjau, fitur, dan teknologi yang digunakan |
| `/projects` | Katalog SEAPEDIA, SINAUWU, DOCVIA, ULASJUJUR, dan HIMAOSE Web Portal, dengan filter kategori serta tautan demo dan kode jika tersedia |
| `/#experience` dan `/experience` | Ringkasan pengalaman dan jurnal lengkap kegiatan magang serta organisasi |
| `/#certifications` | Sertifikat dalam lima bidang, beserta penerbit dan tautan ke koleksi lengkap |
| `/#contact` | Bagian **Jangkau saya** untuk membahas ide aplikasi, magang, atau kolaborasi lewat [email](mailto:ferdianacaesar@gmail.com) dan [LinkedIn](https://www.linkedin.com/in/caesarferdianasuwandi/) |

Gulir dengan mouse atau usap layar untuk menjelajah. Gunakan menu untuk langsung menuju bab tertentu, atau panah di bawah untuk berpindah satu bab. Tombol **Esc** menutup pratinjau. Musik hanya dimuat setelah pengunjung menyalakannya. Situs mengikuti preferensi pengurangan gerakan pada perangkat.

## Menjalankan secara lokal

Gunakan Node.js 20.9 atau lebih baru dan npm. Dari direktori utama repositori, jalankan perintah berikut.

```sh
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Halaman kontak memakai tautan email langsung. Tombol salin alamat memerlukan akses papan klip melalui HTTPS atau localhost.

### Pemeriksaan dan build produksi

```sh
npm run lint
npm run test:motion
npm run test:puzzle
npm run build
npm run start
```

Uji gerak memeriksa batas transisi, arah guliran, dan perhitungan zoom. Saat memeriksa tampilan, coba juga gulir bolak-balik dari sertifikat ke kontak, buka pratinjau projek, lalu periksa menu pada layar kecil.

## Struktur dan pembaruan konten

Situs dibangun dengan Next.js App Router, React, dan TypeScript. Animasi menggunakan CSS, SVG, Canvas 2D, dan Framer Motion.

| Berkas | Fungsi |
| --- | --- |
| [src/app/page.tsx](src/app/page.tsx) | Urutan bab beranda |
| [src/data/portfolio.ts](src/data/portfolio.ts) | Profil, tautan CV, projek, teknologi, pengalaman, dan sertifikat |
| [src/data/journey.ts](src/data/journey.ts) | Nama dan palet warna setiap bab |
| [src/components/SceneJourney.tsx](src/components/SceneJourney.tsx) | Navigasi, gerakan pembuka, dan indikator progres |
| [src/lib/folio-scroll.ts](src/lib/folio-scroll.ts) dan [folio-passages.ts](src/lib/folio-passages.ts) | Pergerakan galeri serta transisi hutan, peta, dan bulan |
| [src/lib/portrait-zoom.ts](src/lib/portrait-zoom.ts) | Titik fokus mata dan perpindahan dari terowongan ke potret |
| [public/images/projects](public/images/projects) | Tangkapan layar dan logo projek |

Untuk mengganti CV, simpan PDF di `public/` dan sesuaikan `profile.resume`. Untuk menambahkan gambar sertifikat, gunakan nama berkas yang sama dengan `id` sertifikat di `public/certificates/`, misalnya `google-ai.webp`. Format yang didukung ialah WebP, PNG, JPG, dan JPEG. Bangun ulang situs setelah mengubah aset.

## Kredit

Latar profil memakai [*Wheat Field with Cypresses* karya Vincent van Gogh](https://www.metmuseum.org/art/collection/search/436535) dari koleksi The Metropolitan Museum of Art. Ikon teknologi memakai [React Icons](https://github.com/react-icons/react-icons) dan aset [Devicon](public/icons/LICENSE-devicon.txt). Merek dan logo tetap milik pemiliknya masing-masing.
