import { Fragment } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { WindowLight, SurveyLines } from "./FolioArt";
import { experiences } from "@/data/portfolio";

function Compass() {
  return (
    <div className="compass" aria-hidden="true">
      <svg viewBox="-120 -120 240 240">
        <defs>
          <linearGradient id="journal-steel" x2="0" y2="1">
            <stop stopColor="#edf1db" /><stop offset=".5" stopColor="#737572" />
            <stop offset="1" stopColor="#fff7d1" />
          </linearGradient>
          <radialGradient id="journal-pivot" cx=".32" cy=".25" r=".75">
            <stop stopColor="#fffad4" /><stop offset=".37" stopColor="#dbac5a" />
            <stop offset=".88" stopColor="#69441c" /><stop offset="1" stopColor="#311c10" />
          </radialGradient>
        </defs>
        <g className="compass-hand" strokeLinejoin="round" stroke="#311e13" strokeWidth=".6">
          <path d="M0 -100 6 0 0 97 -6 0Z" fill="url(#journal-steel)" />
          <path d="M0 -100 6 0H-6Z" fill="#a33621" />
          <path d="M0 -100 6 0 0 97Z" fill="#160f0c" opacity=".55" />
          <path d="M0 -95 -5 0" stroke="#ffca8a" />
        </g>
        <circle r="10" fill="url(#journal-pivot)" stroke="#281a0d" />
        <circle r="4" fill="url(#journal-pivot)" stroke="#4a2c11" />
        <path d="M-2 2 2 -2" stroke="#392314" />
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
        <span className="route-channel" aria-hidden="true"><span className="route" /></span>
        {experiences.filter(entry => !entry.archiveOnly).map((entry, index) => (
          <Fragment key={entry.id}>
            <article>
              <p className="trail-period">{entry.period.replace(" - ", " – ")}</p>
              <h3>{entry.name.split(" - ")[0]}</h3>
              <h4>{entry.role}</h4>
              <p>{entry.description}</p>
              {entry.location && <small>{entry.location}</small>}
            </article>
            {index === 0 && <span className="stratum ammonite" aria-hidden="true" />}
            {index === 2 && <span className="stratum fish" aria-hidden="true" />}
            {index === 4 && <span className="stratum quartz" aria-hidden="true" />}
          </Fragment>
        ))}
        <Link className="chapter-secondary" href="/experience" target="_blank" rel="noreferrer">
          Lihat jurnal lengkap <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
