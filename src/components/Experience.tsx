"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import TravelJournal from "./TravelJournal";
import { ArrowUpRight, BookOpen, TrainFront, X } from "lucide-react";
import { experiences } from "@/data/portfolio";

const stops = experiences.filter(entry => !entry.archiveOnly);
const firstYear = stops[0].period.match(/\d{4}/)?.[0];

export default function Experience() {
  const [index, setIndex] = useState(0);
  const journal = useRef<HTMLDialogElement>(null);
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const cabin = ref.current!;
    const update = (event: Event) => {
      const next = (event as CustomEvent<number>).detail;
      setIndex(next);
    };
    cabin.addEventListener("rail:stop", update);
    return () => cabin.removeEventListener("rail:stop", update);
  }, []);
  const stop = stops[index];
  return (
    <section ref={ref} id="experience" className="carriage" data-stops={stops.length + 1} aria-label="Pengalaman magang dan organisasi">
      <div className="rail-cabin" aria-hidden="true">
        <div className="rail-window">
          <div className="rail-view">
            <div className="rail-fields" />
            <div className="rail-sunset" />
            <div className="rail-flock">
              {[0, 1, 2].map(i => <i key={i} />)}
            </div>
            <div className="rail-poles" />
          </div>
        </div>
        <div className="rail-light" />
        <div className="rail-lamps" />
      </div>
      <div className="rail-atmosphere" aria-hidden="true">
        <div className="rail-sunbeam" />
        <div className="rail-dust">
          {Array.from({length: 18}, (_, i) => (
            <i key={i} style={{
              left: (6 + i * 37 % 87) + "%",
              top: (9 + i * 29 % 97) + "%",
              animationDelay: -(i * 2.13) + "s",
              animationDuration: (6 + i * 7 % 9) + "s",
            }} />
          ))}
        </div>
      </div>
      <div className="rail-route" role="img" aria-label={stop ? `Pemberhentian ${index + 1} dari ${stops.length}` : "Akhir perjalanan"}>
        <span>{firstYear}</span>
        <div>
          {stops.length <= 10 && stops.map(item => <i key={item.id} />)}
          {stops.length <= 10 && <i className="rail-terminus" />}
          <TrainFront aria-hidden="true" size={19} />
        </div>
        <span>{stops[stops.length - 1].period.slice(-4)}</span>
      </div>
      <div className="rail-log">
        <article aria-live="polite" aria-atomic="true">
          {stop ? (
            <div key={stop.id}>
              <p>{index + 1} / {stops.length} · {stop.period.replace(" - ", " – ")}</p>
              <h2>{stop.name.split(" - ")[0]}</h2>
              <h3>{stop.role}</h3>
              <div className="journal-actions">
                <button className="chapter-secondary" type="button" aria-haspopup="dialog" onClick={() => {
                  journal.current?.showModal();
                  journal.current?.scrollTo(0, 0);
                }}>
                  <BookOpen size={16} aria-hidden="true"/> Buka jurnal
                </button>
              </div>
            </div>
          ) : (
            <div key="end" className="rail-ending">
              <h2>Perjalanan selesai.</h2>
              <p>Catatanku baru sampai di sini. Perjalananku belum selesai. Masih banyak hal yang ingin aku telusuri.</p>
              <div className="journal-actions">
                <Link className="chapter-secondary" href="/experience" target="_blank" rel="noreferrer">
                  Lihat semua pengalaman <ArrowUpRight size={16} aria-hidden="true"/>
                </Link>
              </div>
            </div>
          )}
        </article>
      </div>
      {stop && <dialog ref={journal} className="journal-dialog" aria-label={`Jurnal ${stop.name}`}
        onClick={event => { if (event.target === event.currentTarget) journal.current?.close(); }}>
        <button className="journal-close" type="button" aria-label="Tutup jurnal" onClick={() => journal.current?.close()}>
          <X size={22} />
        </button>
        <TravelJournal entry={stop} number={experiences.indexOf(stop)+1} />
      </dialog>}
    </section>
  );
}
