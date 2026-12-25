import Image from "next/image";
import { TrainFront, Paperclip } from "lucide-react";
import type { ExperienceEntry } from "@/data/portfolio";
import "./journal.css";

export default function TravelJournal({ entry, number }: { entry: ExperienceEntry; number: number }) {
  return (
    <article className="travel-book" aria-label={entry.name}>
      <div className="journal-title">
        <div className="journal-stamp" aria-hidden="true">
          <TrainFront size={25} />
          <span>CFS · {entry.period.slice(-4)}</span>
        </div>
        <small>Catatan {String(number).padStart(2, "0")} / {entry.category}</small>
        <h2>{entry.name}</h2>
        <strong>{entry.role}</strong>
        {entry.division && <p>{entry.division}</p>}
        <p className="journal-period">{entry.period.replace(" - ", " – ")}</p>
      </div>
      <div className="journal-notes">
        <h3>Catatan perjalanan</h3>
        <p>{entry.description}</p>
        {!!entry.highlights?.length && <ul>{entry.highlights.map(line => <li key={line}>{line}</li>)}</ul>}
        {!!entry.skills?.length && <p><b>Teknologi</b><br/>{entry.skills.join(" · ")}</p>}
        {!!entry.photos?.length && (
          <div className="journal-album">
            {entry.photos.map(photo => (
              <a key={photo.src} href={photo.src} target="_blank" rel="noreferrer">
                <Image src={photo.src} alt={photo.alt} width={720} height={500} unoptimized />
              </a>
            ))}
          </div>
        )}
        {entry.videos?.map(video => (
          <video key={video.src} aria-label={video.title} controls preload="none" src={video.src} />
        ))}
        {entry.documents?.map(doc => (
          <a className="journal-doc" key={doc.href} href={doc.href} target="_blank" rel="noreferrer">
            <Paperclip size={16} aria-hidden="true"/> {doc.label}
          </a>
        ))}
      </div>
    </article>
  );
}
