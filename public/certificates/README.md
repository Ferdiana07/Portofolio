# Gambar sertifikat

## Menambah sertifikat

1. Pilih bidang di bawah ini. Simpan gambar halaman utama sertifikat di subfolder yang sesuai. Gunakan WebP, PNG, JPG, atau JPEG dengan ekstensi huruf kecil. Lebar 1.600 piksel sudah cukup untuk teks kecil. Periksa informasi pribadi sebelum menyimpan gambar di folder publik.
2. Pilih nama file singkat dengan huruf kecil dan tanda hubung. Gunakan satu gambar per sertifikat dan pastikan namanya unik di semua bidang.
3. Di `src/data/portfolio.ts`, cari `certificationCategories`. Tambahkan data di daftar `items` pada bidang yang sama. Nilai `id` harus sama dengan nama gambar tanpa ekstensi.
4. Buka `/#certifications` untuk memeriksa hasil. Muat ulang halaman setelah menambah gambar dan bangun ulang situs untuk produksi. Sertakan gambar serta data dalam commit yang sama.

Contoh untuk file `public/certificates/cloud/cloud-fundamentals.webp` dalam bidang Cloud

```ts
{ id: "cloud-fundamentals", name: "Cloud Fundamentals", issuer: "Nama penerbit" },
```

Untuk bidang baru, buat subfolder dan tambahkan objek berisi `title`, `folder`, dan `items`. Nilai `folder` adalah nama subfolder. Jumlah sertifikat dan bidang dihitung otomatis. Jika gambar belum tersedia, judul dan penerbit tetap tampil tanpa tombol pratinjau.

## Artificial Intelligence (`ai/`)

- `google-ai.webp` — Google AI Professional Certificate
- `ai-agent.webp` — Build an AI Agent
- `dasar-ai.webp` — Dasar AI
- `modern-ai.webp` — Introduction to Modern AI

## Fullstack Developer (`fullstack/`)

- `mern.webp` — Fullstack Development MERN Lastmile 2026
- `assistant-web.webp` — Assistant Web Developer
- `ibm-granite.webp` — IBM Granite Models for Software Development

## Cloud (`cloud/`)

- `aws-cloud.webp` — AWS Cloud Practitioner

## Cyber Security (`cyber-security/`)

- `pre-security.webp` — Pre Security (TryHackMe)
- `security-risk.webp` — Manage Security Risk
- `cybersecurity.webp` — Foundations of Cybersecurity

## Database (`database/`)

- `database-design.webp` — Database Design
- `database-sql.webp` — Database Programming with SQL
