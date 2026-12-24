# Audit portofolio Caesar Ferdiana Suwandi

Audit ini mencakup rute `/` dengan tujuh bab, rute `/projects` dengan empat pilihan filter dan lima projek, serta elemen bersama. Pemeriksaan menggabungkan source code dan tangkapan Chromium pada 1440 × 900 serta 390 × 844. Setelah pembaruan minat, tab juga diperiksa di lebar 320, 768, dan desktop ringkas. Perangkat seluler diuji lewat emulasi sentuh. Temuan performa di bawah bersumber dari desain dan implementasi, tanpa pengukuran frame rate perangkat fisik.

**Kesimpulan.** Audit awal menemukan tiga ciri yang mudah diingat, yaitu puzzle C/F/S, tekstur kanvas, dan warna tiap bab. Nama dan puzzle paling kuat, sementara perkenalan serta jalan ke projek ada di tepi panggung. Di tampilan dalam, informasi profesional padat dan ketentuan berpindah bab bergantung pada posisi scroll. Revisi **Studio Kain** menempatkan lukisan wajah Caesar sebagai pusat hero serta mendekatkan akses projek dan CV ke perkenalan.

## Beranda dan ketujuh bab

| Bab | Elemen dan kondisi sekarang | Dampak dan keputusan di Studio Kain |
| --- | --- | --- |
| **Kenalan** `#top` | Saat audit awal, kata “Caesar.” dan tiga lembar C/F/S mendominasi panggung. Puzzle bisa dipecah menjadi 12 potongan, diputar, dipasang, dan disusun ulang. | Revisi menampilkan potret Caesar dengan iris yang mengikuti kursor. Nama, minat, Lihat projek, dan Buka CV berada dalam satu kelompok. Puzzle tetap tersedia melalui tombol tersendiri di web. |
| **About me** `#hello` | Ilustrasi pribadi dengan pupil mengikuti mouse di desktop, foto bergambar dengan pupil statis pada sentuh, judul kinetik, biografi, label minat mengetik ulang, tab minat, dan tautan Profil & Skill. | Interaksi mata memberi rasa personal. Saat judul, label ketik, dan latar bergerak berdekatan, perhatian sering kembali ke teks yang sudah dibaca. Pada alternatif, panel minat tetap terbaca dan gerak muncul saat tab dipilih. Tab berurutan **Cybersecurity, Cloud, AI**. Setiap pilihan punya ikon, alasan ketertarikan, dan contoh topik atau projek. |
| **Profil & Skill** `#about` | Kartu pendidikan kampus/sekolah, IPK sementara “N/A”, keterampilan kerja tim, dan empat kelompok logo teknologi. Kartu timbul dan slot ikon cekung membentuk hirarki material. Di HP, badan bab 649 px menampung sekitar 1.660 px isi. | Judul, pendidikan dan skill mudah dibedakan di desktop. Di layar kecil, bukti kemampuan teknis baru muncul setelah beberapa guliran. Label IPK “N/A” memakan tempat tanpa menjawab apa pun. Alternatif memasangkan pendidikan dan skill, menunjukkan nama teknologi secara langsung, serta menaruh CV dekat judul. Rincian lengkap CV tetap jadi sumber pengalaman dan pendidikan. |
| **Preview projek** `#projects` | Lima kartu screenshot pada kipas perspektif, kartu aktif paling depan, panah, titik indikator, swiping, nama terpilih, dan dua jalur keluar ke katalog. | Objek utama langsung menunjukkan karya. Kartu di sisi panggung terpotong oleh batas viewport, sehingga sebagian judul samping sulit dipindai. **Prioritas tinggi** untuk membedakan “Pilih projek”, “Lihat detail”, dan “Semua projek”. Alternatif menampilkan satu screenshot utuh, penghitung 1–5, pasangan panah, aksi Detail, dan aksi Semua projek yang menetap saat kartu berganti. |
| **Jejak** `#experience` | Kanvas hijau hutan, kartu kronologi magang, tanggal, peran, ringkasan, capaian, lalu tiga organisasi. Pada 390 px tingginya sekitar 2.663 px dalam badan 649 px. | Kontras dengan bab sebelumnya memberi jeda emosional yang bagus. Organisasi jauh di bawah layar pertama, sehingga pengunjung harus menuntaskan bacaan magang untuk menemukan bagian itu. Alternatif menaruh dua pengalaman sebagai entri singkat dan daftar organisasi di sampingnya pada desktop. Pada HP kedua kelompok mendapat judul yang terlihat, dengan rincian panjang tetap bisa dirujuk melalui CV. |
| **Belajar** `#certifications` | Pengantar tetap di tempat. Lima kelompok sertifikat ada di area gulir sendiri, lengkap dengan penerbit, jumlah, dan nama kursus. Pada 390 px, daftar setinggi sekitar 1.739 px terlihat melalui area sekitar 442 px. | Daftarnya kredibel dan mudah diverifikasi; gulir bersarang mengurangi keterlihatan kelompok di bawah. Alternatif memperlihatkan kelima nama kelompok sekaligus dan membuka satu contoh daftar. Cybersecurity jadi pilihan awal sesuai minat baru. Tautan Lihat sertifikat membawa pengunjung ke daftar bukti lengkap. |
| **Kontak** `#contact` | Judul, penjelasan, salin email, lokasi, dan form Nama/Email/Subjek/Pesan. Pada 390 px, badan bab 649 px menampung sekitar 1.552 px. Dalam simulasi, formulir mempertahankan input saat gagal dan mengosongkannya saat berhasil. | Email menyediakan jalur cepat yang baik. Di HP, jarak dari undangan ke tombol kirim cukup panjang. Alternatif menempatkan empat label permanen dalam bidang cekung dengan jarak konsisten. Teks balasan, kontak sosial, dan umpan balik berada dekat tindakan. FigCraft memperagakan status salin dan kirim. Pengisian dan pengiriman sesungguhnya ada di web. |

## Katalog `/projects`

| Elemen | Temuan dan perubahan desain |
| --- | --- |
| **Akses dan orientasi** | Tautan Kembali ke beranda memberi jalur balik, sementara tata letak beralih ke dokumen gulir biasa. Beranda membuka katalog di tab baru dan memberi petunjuk itu lewat pembaca layar. Di versi desain, petunjuk langsung di label tujuan layak dipertahankan ketika kembali ke implementasi web. |
| **Filter** | Semua (5), AI (2), Full-stack (2), dan Web (1) memakai status aktif dan hasil yang diumumkan ke pembaca layar. Pengujian desktop pada filter AI menghasilkan SINAUWU dan ULASJUJUR. Alternatif menempatkan hitungan pada strip yang sama; masing-masing pilihan punya hasil yang dapat diklik di prototipe. |
| **Daftar dan tindakan** | Gambar memuat screenshot utuh. Nama, kategori, status, deskripsi, TechStack dan beberapa tindakan ada pada tiap kartu. Media, nama, dan Lihat detail membuka modal yang sama. Pengulangan menambah kerja memindai pada daftar panjang. Alternatif memberi satu ringkasan singkat per entri dan satu tindakan Detail yang eksplisit. Stack dan fitur rinci ada di detail. |
| **Detail projek** | Detail menampilkan gambar, deskripsi, fitur, stack, status, serta tautan repo/demo sesuai ketersediaan. Di desktop fokus masuk ke tombol Tutup jendela dan Escape menutup modal. Di layar sentuh yang diemulasikan, ketukan membuka detail. Alternatif menyediakan frame detail bagi kelima projek, dengan aksi kembali dan detail yang bisa digulir. |
| **Status dan kredibilitas** | Hanya SINAUWU dan HIMAOSE Web Portal punya Live Demo dalam data. SEAPEDIA, DOCVIA, dan UlasJujur mempunyai kode sumber tanpa aksi demo. Tag kategori mempertahankan jenis pekerjaan yang sesuai isi projek. |
| **Penutup** | Tautan GitHub menampung eksperimen tambahan secara natural. Posisinya setelah daftar sesuai alur baca dan dipertahankan di alternatif. |

| Projek | Hal yang layak terlihat lebih awal |
| --- | --- |
| **SEAPEDIA** | Marketplace bahari, tiga kelompok pengguna, dan alur checkout. Screenshot gelap memiliki bobot visual besar. Bingkai linen memberi pemisah dari latar bab. |
| **SINAUWU** | PDF menjadi rangkuman, flashcard, dan kuis. Tampilkan demo dekat deskripsi agar hasil kerjanya mudah dicoba. |
| **DOCVIA** | Fokus pada pemesanan konsultasi dan portal pasien, dokter, serta admin. Kelaskan sebagai Full-stack. |
| **UlasJujur** | Analisis sentimen bahasa Indonesia dan ketidaksesuaian isi ulasan dengan rating menjadi pembeda yang konkret. Tampilkan status Belum publik dekat judul. |
| **HIMAOSE Web Portal** | Portal resmi Himpunan Mahasiswa Oseanografi UNDIP. Beri ruang untuk tangkapan landing dan kaitkan ke demo serta kode sumber. |

## Komponen bersama dan kualitas pengalaman

- **Intro dan pemulihan fokus.** Intro CFS berjalan sekitar 3,9 detik pada sesi pertama. Deep link dan preferensi gerak rendah melewati pembuka. Saat pengunjung baru hanya ingin membuka CV atau projek, penantian sebelum akses pertama terasa panjang. Di desain alternatif, hero terbuka langsung. Animasi awal bermain di sekitar objek yang sudah terlihat.
- **Navigasi, indikator, dan scroll.** Desktop menghabiskan gulir isi sebelum pergantian bab. HP memakai panah/menu untuk pindah dan gulir sentuh untuk isi. Pengukur memberi letak, tetapi perbedaan aturan kurang mudah dipelajari saat pertama kali sampai ke bab panjang. Jadikan nama bab, sebelumnya, dan berikutnya tetap di posisi yang sama saat adegan berubah. Menu langsung tetap mendukung lompat bab.
- **Warna dan kontras.** Mint, clay, lilac, aprikot, hijau hutan, sage, dan parchment membantu mengingat posisi. Warna tinta berpasangan dengan latar. Garis pengukur, ikon kecil, dan teks sekunder perlu tetap terlihat di atas motif. Di alternatif, serat lebih kuat di hero dan lebih ringan di halaman isi. Foreground menggunakan tinta pekat, dan kontrol aktif menggabungkan warna isi dengan posisi atau relief.
- **Tipografi dan hirarki.** Bodoni Moda memberi karakter, Manrope menangani informasi, dan tautan kecil kadang terlalu dekat dengan gaya catatan. Prioritaskan aksi utama dalam satu area. Georgia dan Segoe UI digunakan di berkas FigCraft untuk komposisi alternatif. Sistem ini mempertahankan display serif, teks fungsi yang lugas, jarak baca antarkolom, serta ruang longgar di sekitar judul.
- **Neumorphism dan 3D.** Kontrol timbul, kartu cekung, form dan media sudah punya kedalaman. Terlalu banyak panel dengan bayangan serupa meratakan hirarki. Alternatif memakai relief pada kontrol, cekungan pada bidang isi, dan perspektif tipis untuk galeri. Kedalaman hero berasal dari cahaya dan serat lukisan. Garis fokus tetap jelas.
- **Kursor, suara, footer.** Cursor kain dan jejak serat cocok dengan tema. Pada formulir, kursor asli menjaga keterbacaan caret. Musik punya kontrol opt-in, pause saat tab tersembunyi, dan volume rendah. Footer menyediakan identitas dan tautan penutup, sementara bab kontak menjadi tempat utama menemukan kembali email dan sosial. Label kecil kontrol gerak perlu tetap jelas di layar kompak.
- **Keyboard dan sentuh.** Tab minat bisa dipilih dengan panah, Home, dan End. Katalog sudah punya Escape dan pemulihan fokus. Tindakan utama memakai target 44 px dan outline fokus yang tampak. Potret menampilkan tatapan netral pada perangkat sentuh dan saat reduced motion aktif.
- **Pemuatan dan gerak.** Situs saat ini memakai SVG lokal, transform/opacity untuk atmosfer, MotionValues pada puzzle, dan gerak yang bisa dijeda. Hal yang perlu diukur saat rancangan diimplementasikan adalah biaya mask saat arah gulir berubah, shadow pada kartu, dan layar kecil dengan banyak dekorasi. Lokalisasi efek pada satu lapisan transisi dan satu objek foreground membantu menjaga respons. Untuk reduced motion, gunakan pergantian langsung dan ubah pose atau warna tanpa perjalanan layar.

## Referensi dan arah visual

- **Nesil Noble.** Perjalanan antaradegan, undangan masuk yang pendek, dan akses langsung ke Work/About/Contact memberi contoh bagaimana cerita imersif tetap bisa dilompati. Penerapannya ada pada panggung per bab dengan panah dan menu yang jelas. [Nesil’s Lucid Dreams](https://nesilnoble.com/)
- **Jan Decker.** Potret berbasis karakter dan beanie 3D yang merespons aksi memberi pengunjung benda yang bisa dimainkan. Di Studio Kain, interaksi paling personal ada pada tatapan di dalam potret, diikuti galeri dan kontrol taktil. [Portofolio Jan Decker](https://www.deckerj.com/) · [Catatan Jan tentang penerapannya](https://dribbble.com/shots/27891745-Personal-design-portfolio-designed-and-coded-by-me)

**Studio Kain** membuka dengan kanvas gelap `#211C19`, judul krem `#F5E9D4`, aksen emas hangat `#E9BC89`, serta tekstur gouache dari lukisan Caesar. Bab-bab berikutnya tetap bergerak melalui aprikot, lilac, hijau hutan, sage, dan linen gading. Di desktop, potret dan tipografi berbagi satu panggung. Di HP, nama muncul di bagian bawah lukisan, mendekati aksi Projek dan CV.

## Perpindahan dan microinteraction

| Batas bab | Gerak web yang dirancang | Pratinjau FigCraft |
| --- | --- | --- |
| Kenalan → Minat | Sapuan pigmen membuka aprikot, 480 ms. Isi baru bergerak naik 14 px setelah 70 ms. | Dissolve dan pergantian panel. |
| Minat → Profil | Tepi lembar miring sekitar 8°, 460 ms. Catatan pendidikan masuk sebagai satu lembar. | Slide in, tab minat berubah melalui Smart Animate. |
| Profil → Projek | Kartu depan keluar dari tumpukan, durasi 550 ms, tilt maksimal sekitar 5°. | Push dan variasi kartu dengan Smart Animate. |
| Projek → Jejak | Rel bergeser mengikuti arah navigasi, 450 ms. Catatan masuk bergantian 45 ms dan bergeser 12 px. | Slide in menuju timeline. |
| Jejak → Belajar | Warna hutan memudar menuju sage dan membuka catatan belajar, 460 ms. | Dissolve dan panel sertifikat bertaut. |
| Belajar → Kontak | Lembar surat muncul dari bawah sekitar 20 px, 430 ms. Fokus menegaskan tepi kolom. | Move in, lalu perubahan status dekat tombol. |

Tekanan kontrol sekitar 100–140 ms dan pergantian tab sekitar 280 ms. Pada web, kedua iris mengikuti kursor secara kontinu dan dibatasi masker kelopak. Gaze kembali netral saat bab berganti, pointer keluar, atau animasi dijeda. Di FigCraft, lima posisi tatap dapat dicoba dengan hover. Musik, penyalinan clipboard, dan pengiriman form disimulasikan oleh keadaan visual. Storyboard merinci efek sapuan dan transisi berdasarkan scroll.

## Urutan pengembangan dari hasil audit

1. **Prioritas tinggi.** Kunci akses Projek dan CV di viewport pertama, bedakan tahap Galeri, Katalog, dan Detail, lalu jaga navigasi utama tetap di posisi yang dapat diprediksi.
2. **Prioritas tinggi.** Ringkas urutan baca Profil, Jejak, Belajar, dan Kontak di HP. Tampilkan seluruh nama kategori sebelum pengunjung membuka detail.
3. **Prioritas menengah.** Pertahankan tatapan yang halus dan kontrol taktil. Uji batas masker kelopak pada layar lebar dan kompak. Gunakan tatapan netral ketika pengunjung memilih gerak rendah.
4. **Prioritas menengah.** Bangun transisi dari storyboard dengan pengujian scan isi, arah balik, sentuh, fokus, dan reduced motion. Uji kode pada perangkat nyata sebelum menetapkan biaya gerak di perangkat rendah.

Potret tanpa pupil dan tekstur iris berasal dari aset yang dikirim Caesar. Dalam FigCraft, kanvas lukisan, masker kelopak, kedua iris, kontrol, dan teks dapat disunting sebagai lapisan terpisah. Pada web, versi terkompresi dari kedua aset dimuat secara lokal.
