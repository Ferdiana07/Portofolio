import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { experiences } from "@/data/portfolio";
import TravelJournal from "@/components/TravelJournal";
import "./archive.css";

export const metadata = {
  title: "Jurnal perjalanan | Caesar Ferdiana Suwandi",
  description: "Catatan magang dan organisasi Caesar Ferdiana Suwandi.",
};

export default function ExperiencePage() {
  const archive = [...experiences].reverse();
  return (
    <div className="catalogue-page journal-archive">
      <div className="site-shell">
        <header className="archive-cover">
          <Link href="/#experience"><ArrowLeft size={17} /> Kembali ke pengalaman</Link>
          <h1>Jurnal perjalanan</h1>
          <p>Catatan magang dan organisasi</p>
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
