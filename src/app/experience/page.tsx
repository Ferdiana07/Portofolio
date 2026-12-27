import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { experiences } from "@/data/portfolio";
import TravelJournal from "@/components/TravelJournal";
import "./archive.css";

export const metadata = {
  title: "Jurnal perjalanan | Caesar Ferdiana Suwandi",
  description: "Jurnal pengalaman Caesar Ferdiana Suwandi, dari kegiatan kampus hingga pengembangan aplikasi web.",
};

export default function ExperiencePage() {
  const archive = [...experiences].reverse();
  const start = experiences[0]?.period.split(" - ")[0];
  const end = archive[0]?.period.split(" - ").at(-1);
  return (
    <div className="catalogue-page journal-archive">
      <div className="site-shell">
        <header className="archive-cover">
          <Link href="/#experience"><ArrowLeft size={17} /> Kembali ke pengalaman</Link>
          <h1>Jurnal perjalanan</h1>
          {start && end && <p>{start} – {end}</p>}
        </header>
        <div className="archive-layout">
          <nav aria-label="Daftar isi jurnal">
            <h2>Daftar isi</h2>
            {archive.map((entry, i) => (
              <a key={entry.id} href={`#${entry.id}`}>
                <small>{String(archive.length - i).padStart(2, "0")}</small>
                <span>{entry.name}</span>
              </a>
            ))}
          </nav>
          <div className="archive-pages">
            {archive.map((entry, i) => (
              <section key={entry.id} id={entry.id}>
                <TravelJournal entry={entry} number={archive.length-i} />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
