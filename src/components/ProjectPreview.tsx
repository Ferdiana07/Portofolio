"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { projects, type ProjectItem } from "@/data/portfolio";
import ProjectArtwork from "./ProjectArtwork";
import { StudioLight } from "./FolioArt";

function PrintDetail({ project, dismiss }: { project: ProjectItem; dismiss: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog ref={ref} className="print-detail" aria-labelledby="print-name" onClose={dismiss}
      onClick={event => { if (event.target === event.currentTarget) ref.current?.close(); }}>
      <div className="print-sheet">
        <button type="button" className="print-close" aria-label="Tutup pratinjau" onClick={() => ref.current?.close()}>
          <X size={21} />
        </button>
        <div className="print-visual">
          <span className="print-number">Projek {String(projects.indexOf(project) + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}</span>
          <div><ProjectArtwork project={project} /></div>
          <p>{project.tagline}</p>
        </div>
        <div className="print-notes">
          <small>{project.category}</small>
          <h3 id="print-name">{project.title}</h3>
          <p>{project.description}</p>
          <div className="print-links">
            {project.demo && <a href={project.demo} target="_blank" rel="noreferrer">Coba demo <ArrowUpRight size={16} /></a>}
            {project.source && <a href={project.source} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} /></a>}
          </div>
          <h4>Teknologi</h4>
          <ul className="print-tech">{project.stack.map(tool => <li key={tool}>{tool}</li>)}</ul>
          <h4>Fitur utama</h4>
          <ol>{project.features.map(feature => <li key={feature}>{feature}</li>)}</ol>
        </div>
      </div>
    </dialog>
  );
}

export default function ProjectPreview() {
  const [selected, select] = useState<ProjectItem>();
  return (
    <section id="projects" className="folio works" aria-labelledby="works-heading" tabIndex={-1}>
      <div className="works-stage">
        <StudioLight />
        <div className="woodline" aria-hidden="true"><i /><i /></div>
        <div className="forest-pass" aria-hidden="true">
          <div className="forest-sun" />
          <div className="forest-distance" />
          <div className="forest-ridge" />
        </div>
        <header className="works-intro">
          <h2 id="works-heading">
            Projek <br /><span>pilihan.<span className="works-stroke" aria-hidden="true" /></span>
          </h2>
          <p>Dari pasar hasil laut sampai teman belajar. Ini cara saya mencoba ide lewat kode.</p>
        </header>
        <div className="works-track">
          {projects.map(project => (
            <article key={project.id} className="work-print">
              <header>
                <h3>
                  <button type="button" aria-haspopup="dialog" aria-label={`Lihat detail ${project.title}`}
                    onClick={() => select(project)}>
                    {project.title}
                  </button>
                </h3>
                <span>{project.category}</span>
              </header>
              <div className="work-mount">
                <ProjectArtwork project={project} />
                <span className="work-invite" aria-hidden="true">Lihat detail <ArrowUpRight size={16} /></span>
              </div>
              <p className="work-caption">{project.tagline}</p>
              <p>{project.description}</p>
            </article>
          ))}
          <div className="works-end">
            <div className="print-stack" aria-hidden="true">
              {projects.slice(0, 3).map(project => <div key={project.id}><ProjectArtwork project={project} /></div>)}
            </div>
            <p>Detail projek, demo, dan kode sumber</p>
            <Link className="chapter-secondary" href="/projects" target="_blank" rel="noreferrer">
              Lihat semua projek <ArrowUpRight aria-hidden="true" size={16} />
            </Link>
          </div>
        </div>
      </div>
      <div className="forest-run" aria-hidden="true" />
      {selected && <PrintDetail project={selected} dismiss={() => select(undefined)} />}
    </section>
  );
}
