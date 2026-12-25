import { existsSync } from "node:fs";
import { join } from "node:path";
import { ArrowUpRight } from "lucide-react";
import { NightSky } from "./FolioArt";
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
  return (
    <section id="certifications" className="folio studies" aria-labelledby="study-heading" tabIndex={-1}>
      <NightSky />
      <header>
        <h2 id="study-heading">Catatan belajar.</h2>
        <div className="study-sky" aria-hidden="true">
          <div className="lunar-disk" />
          <svg viewBox="-160 -100 320 200" fill="none" stroke="currentColor" strokeWidth=".65">
            <g className="study-orbit">
              <ellipse rx="155" ry="49" transform="rotate(-16)" />
              <ellipse rx="117" ry="76" transform="rotate(24)" strokeDasharray="2 5" />
              <circle cx="-134" cy="60" r="4" fill="currentColor" />
              <circle cx="114" cy="-61" r="2" fill="currentColor" />
            </g>
          </svg>
        </div>
      </header>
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
      <a className="chapter-secondary" href={profile.certificateUrl} target="_blank" rel="noreferrer">
        Lihat koleksi sertifikat <ArrowUpRight aria-hidden="true" size={16} />
      </a>
    </section>
  );
}
