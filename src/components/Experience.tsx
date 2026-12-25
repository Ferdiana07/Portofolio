import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WindowLight, SurveyLines } from "./FolioArt";
import { experiences } from "@/data/portfolio";

function Compass() {
  return (
    <div className="compass" aria-hidden="true">
      <svg viewBox="-120 -120 240 240" fill="none" stroke="currentColor">
        <circle r="111" opacity=".6" />
        <circle r="90" opacity=".6" />
        {Array.from({length: 72}, (_, i) => (
          <path key={i} transform={`rotate(${i * 5})`} d={i % 3 ? "M0 -106v5" : "M0 -106v12"} strokeWidth={i % 3 ? .9 : 2.4}/>
        ))}
        <g fill="currentColor" stroke="none" textAnchor="middle" fontSize="15">
          <text y="-72">U</text><text y="83">S</text><text x="77" y="5">T</text><text x="-77" y="5">B</text>
        </g>
        {[45, 135, 225, 315, 0, 90, 180, 270].map(angle => (
          <g key={angle} transform={`rotate(${angle}) scale(${angle % 90 ? .73 : 1})`}>
            <path d="M0 -64 10 -10 0 0 -10 -10Z" fill="#203b32" />
            <path d="M0 -64V0L-10 -10Z" fill="currentColor" />
          </g>
        ))}
        <g className="compass-hand">
          <path d="M0 -87 10 0 0 87 -10 0Z" fill="#fae1a6" />
          <path d="M0 -87 10 0 0 87Z" fill="#b17536" />
          <path d="M10 0 0 87 -10 0Z" fill="#d36946" />
          <circle r="9" fill="#1a332f" strokeWidth="3" />
        </g>
      </svg>
    </div>
  );
}

export default function Experience() {
  return (
    <section id="experience" className="folio trail" aria-labelledby="trail-heading" tabIndex={-1}>
      <WindowLight />
      <header>
        <div className="journal-shade" aria-hidden="true" />
        <h2 id="trail-heading">Jejak saya.</h2>
        <p>Organisasi dan magang</p>
        <SurveyLines />
        <Compass />
      </header>
      <div className="trail-line">
        <span className="route" aria-hidden="true" />
        {experiences.filter(entry => !entry.archiveOnly).map(entry => (
          <article key={entry.id}>
            <p className="trail-period">{entry.period.replace(" - ", " – ")}</p>
            <h3>{entry.name.split(" - ")[0]}</h3>
            <h4>{entry.role}</h4>
            <p>{entry.description}</p>
            {entry.location && <small>{entry.location}</small>}
          </article>
        ))}
        <Link className="chapter-secondary" href="/experience" target="_blank" rel="noreferrer">
          Lihat jurnal lengkap <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
