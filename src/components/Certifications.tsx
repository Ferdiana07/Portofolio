import { existsSync } from "node:fs";
import { join } from "node:path";
import { ArrowUpRight } from "lucide-react";
import { certificationCategories, profile } from "@/data/portfolio";

export default function Certifications() {
  const images: Record<string, string> = {};
  for (const { items } of certificationCategories) {
    for (const { id } of items) {
      const file = ["webp", "png", "jpg", "jpeg"]
        .map(ext => id + "." + ext)
        .find(name => existsSync(join(process.cwd(), "public", "certificates", name)));
      if (file) images[id] = "/certificates/" + file;
    }
  }
  const total = certificationCategories.reduce((count, group) => count + group.items.length, 0);
  return (
    <section id="certifications" className="folio studies" aria-labelledby="study-heading" tabIndex={-1}>
      <header className="studies-intro">
        <h2 id="study-heading">
          Catatan<br /> <span>
            belajar.
            <svg aria-hidden="true" viewBox="0 0 320 20" fill="currentColor">
              <path d="M3 18C67 3 155 0 247 6Q289 8 318 3C289 11 216 10 185 10Q72 9 4 20Z" />
            </svg>
          </span>
        </h2>
        <p>{total} sertifikat di {certificationCategories.length} bidang, dari dasar AI hingga keamanan siber.</p>
      </header>
      <div className="study-index">
        {certificationCategories.map(group => (
          <article key={group.title}>
            <h3>{group.title}</h3>
            <ul>
              {group.items.map(item => (
                <li key={item.id}>
                  {images[item.id] ? (
                    <a href={images[item.id]} target="_blank" rel="noreferrer">{item.name} <ArrowUpRight size={17} /></a>
                  ) : <span>{item.name}</span>}
                  <small>{item.issuer}</small>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <a className="chapter-secondary" href={profile.certificateUrl} target="_blank" rel="noreferrer">
        Lihat koleksi sertifikat <ArrowUpRight aria-hidden="true" size={16} />
      </a>
    </section>
  );
}
