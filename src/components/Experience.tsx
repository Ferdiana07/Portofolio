import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { experiences } from "@/data/portfolio";
import { Landscape } from "./FolioArt";

// Short, first-person accounts for the scroll. The journal keeps the full entries.
const notes: Record<string, string> = {
  "young-on-top": "Aku membuat konten dan ikut merancang promosi acara. Di luar itu, aku ikut kegiatan sosial, mulai dari kunjungan ke panti hingga aksi lingkungan.",
  "senat-undip": "Aku menjalin kerja sama dengan organisasi di dalam dan luar kampus, sekaligus memublikasikan agenda Badan Kerja Sama Antar Parlemen.",
  "bulutangkis-undip": "Aku mengatur jadwal latihan, menyiapkan kebutuhan di lapangan, dan membantu penyelenggaraan turnamen bulu tangkis tingkat nasional.",
  "bpn-tegal": "Aku memeriksa data dari surat dan dokumen pertanahan, lalu memasukkannya ke sistem digital BPN.",
  "diskominfo-tegal": "Aku ikut mengembangkan situs kecamatan di Kota Tegal dan menjadi operator seminar tentang penggunaan AI di pemerintahan.",
  "smartbridge-indonesia": "Di proyek akhir magang, aku membangun aplikasi web dengan MongoDB, Express, React, dan Node.js, dari antarmuka hingga basis data.",
};

export default function Experience() {
  const entries = experiences.filter(entry => !entry.archiveOnly);
  return (
    <>
      <Landscape />
      <section id="experience" className="folio trail" aria-labelledby="trail-heading" tabIndex={-1}>
        {entries.map((entry, index) => {
          const name = entry.name.split(" - ")[0];
          return (
            <article className="trail-entry" key={entry.id}>
              <div className="trail-copy">
                <div className="trail-meta">
                  {index === 0 ? <h2 id="trail-heading">Jejak saya</h2> : <span>{entry.category}</span>}
                  <span className="trail-dates">{entry.period.replace(" - ", " – ")}</span>
                </div>
                <h3 className={name.length > 22 ? "long-name" : undefined}>{name}</h3>
                <p className="trail-role">{entry.role}{entry.location && <span> · {entry.location}</span>}</p>
                <p className="trail-note">{notes[entry.id] ?? entry.description}</p>
                {index === entries.length - 1 && (
                  <Link className="chapter-secondary" href="/experience" target="_blank" rel="noreferrer">
                    Lihat jurnal lengkap <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
