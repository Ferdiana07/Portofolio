"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Code2, X } from "lucide-react";
import { projects } from "@/data/portfolio";
import { Doodles } from "./StudioProps";
import RailPainting from "./RailPainting";
import ProjectArtwork from "./ProjectArtwork";

function ProjectTitle({ project }: { project: (typeof projects)[number] }) {
  if (project.id !== "himaose2") return project.title;
  return (
    <>
      <span className="art-title-short">HIAMOSE</span>
      <span className="art-title-full">{project.title}</span>
    </>
  );
}

export default function ProjectPreview() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [slots, setSlots] = useState(() => projects.map((_, index) => index));
  const [target, setTarget] = useState<number>();
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const detail = useRef<HTMLDialogElement>(null);
  const selected = projects[active];

  const turnPage = (step: number) => {
    setActive(index => (index + step + projects.length) % projects.length);
    detail.current?.scrollTo(0, 0);
  };

  useEffect(() => {
    const panel = section.current!.closest<HTMLElement>(".journey-panel")!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (pointer: fine)");
    let frame = 0;
    const follow = (event: globalThis.PointerEvent) => {
      if (!motion.matches || event.pointerType !== "mouse" || detail.current?.open) return;
      const x = event.clientX / innerWidth - .5;
      const y = event.clientY / innerHeight - .5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const distance = Math.hypot((x - .42) * innerWidth, (y + .26) * innerHeight);
        panel.style.setProperty("--breeze", String(Math.max(0, 1 - distance / 240)));
        panel.style.setProperty("--look-x", String(x));
        panel.style.setProperty("--look-y", String(y));
      });
    };
    const reset = () => {
      cancelAnimationFrame(frame);
      panel.style.removeProperty("--breeze");
      panel.style.removeProperty("--look-x");
      panel.style.removeProperty("--look-y");
    };
    panel.addEventListener("pointermove", follow);
    panel.addEventListener("pointerleave", reset);
    motion.addEventListener("change", reset);
    return () => {
      reset();
      panel.removeEventListener("pointermove", follow);
      panel.removeEventListener("pointerleave", reset);
      motion.removeEventListener("change", reset);
    };
  }, []);

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const start = drag.current;
    const card = event.currentTarget;
    if (!card.hasPointerCapture(event.pointerId)) {
      if (event.pointerType === "mouse") {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--px", String((event.clientX - rect.left) / rect.width - .5));
        card.style.setProperty("--py", String((event.clientY - rect.top) / rect.height - .5));
      }
      return;
    }
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) < 8) return;
    start.moved = true;
    card.dataset.moving = "true";
    card.style.translate = `${dx}px ${dy}px`;
    const hit = document.elementsFromPoint(event.clientX, event.clientY)
      .find(node => node !== card && node.classList.contains("art-frame"));
    setTarget(hit instanceof HTMLElement ? Number(hit.dataset.index) : undefined);
  };

  const release = (event: PointerEvent<HTMLButtonElement>, index: number) => {
    const card = event.currentTarget;
    if (!card.hasPointerCapture(event.pointerId)) return;
    card.releasePointerCapture(event.pointerId);
    delete card.dataset.moving;
    card.style.removeProperty("translate");
    if (event.type === "pointerup" && drag.current?.moved && target !== undefined) {
      const next = [...slots];
      [next[index], next[target]] = [slots[target], slots[index]];
      setSlots(next);
    }
    setTarget(undefined);
  };

  return (
    <section ref={section} id="projects" className="atelier">
      <h2>Yang saya bangun.</h2>
      <p>Pilih karya untuk melihat detail<span>, atau seret untuk menukar posisi</span>.</p>
      <div className="atelier-stage" role="group" aria-label="Galeri projek">
        <span className="future-print">Coming Soon</span>
        <div className="future-print rail-mount">
          <RailPainting />
          <svg className="trip-loop" aria-hidden="true" viewBox="0 0 160 116" preserveAspectRatio="none">
            <path d="M102 9C61-1 6 14 5 57S55 115 105 107C171 97 172 24 116 10Q89 2 63 8" />
          </svg>
          <svg className="trip-note" role="img" aria-label="Trip?" viewBox="0 0 100 52">
            <path className="trip-arrow" d="M72 49Q98 43 94 24Q92 15 78 17M85 10L77 17L86 22" />
            {/* Hand-lettered to keep the same pen strokes on phones and desktop. */}
            <g transform="rotate(-8 36 24)">
              <path d="M4 12Q15 8 30 10M19 11Q13 25 12 37M23 22L20 35Q26 19 32 22M37 22Q31 41 41 31M39 15L39.5 14" />
              <path d="M46 21L39 46M44 28C56 10 62 29 49 34Q45 36 44 33M59 14C60 3 77 5 71 16C68 21 62 21 62 27M61 34L61 35" />
            </g>
          </svg>
        </div>
        {projects.map((project, index) => (
          <button
            key={project.id}
            type="button"
            className="art-frame"
            data-index={index}
            data-slot={slots[index]}
            data-target={target === index}
            aria-labelledby={`art-title-${project.id}`}
            aria-haspopup="dialog"
            onPointerDown={event => {
              if (event.button !== 0 || !event.isPrimary) return;
              if (event.pointerType === "touch" && matchMedia("(max-width: 700px)").matches) {
                drag.current = null;
                return;
              }
              drag.current = { x: event.clientX, y: event.clientY, moved: false };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={move}
            onPointerUp={event => release(event, index)}
            onPointerCancel={event => release(event, index)}
            onClick={event => {
              if (event.detail && drag.current?.moved) return;
              setActive(index);
              const rect = event.currentTarget.getBoundingClientRect();
              const dialog = detail.current!;
              dialog.style.setProperty("--dx", `${rect.left + rect.width / 2 - innerWidth / 2}px`);
              dialog.style.setProperty("--dy", `${rect.top + rect.height / 2 - innerHeight / 2}px`);
              dialog.showModal();
              dialog.scrollTop = 0;
            }}
          >
            <span className="art-print"><ProjectArtwork project={project} /></span>
            <span className="art-caption">
              <span className="print-name" id={`art-title-${project.id}`}>
                <span className="sr-only">Buka detail </span>
                <ProjectTitle project={project} />
                {[0, 2, 3].includes(index) && (
                  <svg className="featured-loop" aria-hidden="true" viewBox="0 0 130 36" preserveAspectRatio="none" fill="none" stroke="#b84e29">
                    <path pathLength="1" vectorEffect="non-scaling-stroke" strokeWidth="1.4" d="M109 6C82-2 5 3 4 20S123 37 125 15C128 2 77 1 52 6" />
                  </svg>
                )}
              </span>
              <ArrowUpRight size={15} />
            </span>
          </button>
        ))}
        <Doodles />
      </div>
      <Link href="/projects" target="_blank" rel="noreferrer" className="art-all chapter-secondary">
        Lihat semua projek <ArrowUpRight size={16} aria-hidden="true" />
      </Link>
      <dialog
        ref={detail}
        aria-labelledby="art-name"
        className="art-detail"
        onClick={event => {
          if (event.target === event.currentTarget) detail.current?.close();
        }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") turnPage(-1);
          if (event.key === "ArrowRight") turnPage(1);
        }}
      >
        <button className="book-close" type="button" aria-label="Tutup detail" onClick={() => detail.current?.close()}><X size={21} /></button>
        <article className="project-book" key={selected.id}>
          <div className="book-photo">
            <div className="book-category">{selected.category}</div>
            <figure>
              <div className="art-print"><ProjectArtwork project={selected} /></div>
              <figcaption>{selected.tagline}</figcaption>
            </figure>
          </div>
          <div className="book-notes">
            <h3 id="art-name" aria-live="polite"><ProjectTitle project={selected} /></h3>
            <p>{selected.description}</p>
            <h4>Teknologi</h4>
            <ul>{selected.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
            <div className="book-links">
              {selected.demo && <a href={selected.demo} target="_blank" rel="noreferrer">Coba demo <ArrowUpRight size={16} /></a>}
              {selected.source && <a href={selected.source} target="_blank" rel="noreferrer"><Code2 size={16} /> GitHub</a>}
              <Link href={`/projects#${selected.id}`} target="_blank" rel="noreferrer">Selengkapnya <ArrowUpRight size={16} /></Link>
            </div>
          </div>
        </article>
        <div className="book-pages">
          <button type="button" aria-label="Projek sebelumnya" onClick={() => turnPage(-1)}><ArrowLeft size={19} /></button>
          <span aria-live="polite">Karya {active + 1} / {projects.length}</span>
          <button type="button" aria-label="Projek berikutnya" onClick={() => turnPage(1)}><ArrowRight size={19} /></button>
        </div>
      </dialog>
    </section>
  );
}
