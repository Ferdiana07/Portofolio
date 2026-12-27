import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { experiences } from "@/data/portfolio";
import { FolioReveal, InkLine } from "./FolioReveal";
import { Landscape } from "./FolioArt";

// Short, first-person accounts for the scroll. The journal keeps the full entries.
const notes: Record<string, string> = {
  "young-on-top": "Aku merancang promosi acara bersama tim dan membuat konten untuk publikasi. Aku juga ikut mengunjungi panti dan terlibat dalam aksi lingkungan.",
  "senat-undip": "Aku menjalin kerja sama dengan organisasi di dalam dan luar kampus, sekaligus memublikasikan agenda Badan Kerja Sama Antar Parlemen.",
  "bulutangkis-undip": "Aku mengatur jadwal latihan, menyiapkan kebutuhan di lapangan, dan membantu penyelenggaraan turnamen bulu tangkis tingkat nasional.",
  "bpn-tegal": "Aku membantu memindahkan arsip pertanahan dari berkas fisik ke sistem digital BPN. Setiap data aku cocokkan dengan surat aslinya sebelum dicatat.",
  "diskominfo-tegal": "Aku membantu membangun situs kecamatan di Kota Tegal. Saat seminar dan diskusi tentang penerapan AI di pemerintahan, aku bertugas sebagai operator teknis.",
  "smartbridge-indonesia": "Setelah berlatih membangun antarmuka dan mengelola basis data setiap hari, aku menyatukan keduanya dalam proyek akhir berupa aplikasi web dengan MongoDB, Express, React, dan Node.js.",
};

export default function Experience() {
  const entries = experiences.filter(entry => !entry.archiveOnly);
  return (
    <>
      <Landscape />
      <section id="experience" className="folio trail" aria-labelledby="trail-heading" tabIndex={-1}>
        <h2 className="sr-only" id="trail-heading">Jejak saya</h2>
        {entries.map((entry, index) => {
          const name = entry.name.split(" - ")[0];
          return (
            <article className="trail-entry" key={entry.id}>
              <FolioReveal className="trail-copy">
                <InkLine className="trail-meta" horizontal>
                  <span className="trail-dates">{entry.period.replace(" - ", " – ")}</span>
                </InkLine>
                <InkLine>
                  <h3 className={name.length > 22 ? "long-name" : undefined}>{name}</h3>
                </InkLine>
                <InkLine>
                  <p className="trail-role">{entry.role}{entry.location && <span> · {entry.location}</span>}</p>
                  <p className="trail-note">{notes[entry.id] ?? entry.description}</p>
                </InkLine>
                {index === entries.length - 1 && (
                  <Link className="chapter-secondary" href="/experience" target="_blank" rel="noreferrer">
                    Lihat jurnal lengkap <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </FolioReveal>
            </article>
          );
        })}
      </section>
    </>
  );
}
