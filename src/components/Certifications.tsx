import { existsSync } from "node:fs";
import { join } from "node:path";
import { ArrowUpRight } from "lucide-react";
import { certificationCategories, profile } from "@/data/portfolio";
import { FolioReveal, InkLine } from "./FolioReveal";
import CertificateRow from "./CertificateRow";

export default function Certifications() {
  const images: Record<string, string> = {};
  for (const { folder, items } of certificationCategories) {
    for (const { id } of items) {
      const file = ["webp", "png", "jpg", "jpeg"]
        .flatMap(ext => [folder + "/" + id + "." + ext, id + "." + ext])
        .find(name => existsSync(join(process.cwd(), "public", "certificates", name)));
      if (file) images[id] = "/certificates/" + file;
    }
  }
  const total = certificationCategories.reduce((count, group) => count + group.items.length, 0);
  return (
    <section id="certifications" className="folio studies" aria-labelledby="study-heading" tabIndex={-1}>
      <header className="studies-intro">
        <FolioReveal>
          <InkLine>
            <h2 id="study-heading">
              Ruang<br /> <span>belajar.
                <svg aria-hidden="true" viewBox="0 0 320 20" fill="currentColor">
                  <path d="M3 18C67 3 155 0 247 6Q289 8 318 3C289 11 216 10 185 10Q72 9 4 20Z" />
                </svg>
              </span>
            </h2>
          </InkLine>
          <InkLine>
            <p>Saya mengumpulkan {total} sertifikat dari {certificationCategories.length} bidang, mulai dari perancangan basis data hingga keamanan siber.</p>
          </InkLine>
        </FolioReveal>
      </header>
      <div className="study-index">
        {certificationCategories.map(group => (
          <article key={group.title}>
            <FolioReveal>
              <InkLine horizontal><h3>{group.title}</h3></InkLine>
              <InkLine>
                <ul>
                  {group.items.map(item => (
                    <CertificateRow key={item.id} {...item} image={images[item.id]} />
                  ))}
                </ul>
              </InkLine>
            </FolioReveal>
          </article>
        ))}
      </div>
      <a className="chapter-secondary" href={profile.certificateUrl} target="_blank" rel="noreferrer">
        Lihat koleksi sertifikat <ArrowUpRight aria-hidden="true" size={16} />
      </a>
    </section>
  );
}
