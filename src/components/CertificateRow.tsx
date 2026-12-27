"use client";

import Image from "next/image";
import { Plus } from "lucide-react";
import { useRef, useState } from "react";

type CertificateProps = { id: string; name: string; issuer: string; image?: string };

export default function CertificateRow({ id, name, issuer, image }: CertificateProps) {
  const row = useRef<HTMLLIElement>(null);
  const [state, setState] = useState<"idle" | "open" | "closed">("idle");
  const open = state === "open";
  const label = <><span>{name}</span><small>{issuer}</small></>;

  if (!image) return <li><div className="study-label">{label}</div></li>;

  function showPreview() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "instant" : "smooth" });
  }

  return (
    <li ref={row}>
      <button type="button" className="study-label" aria-expanded={open} aria-controls={id + "-preview"}
        onClick={() => {
          setState(open ? "closed" : "open");
          if (!open && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            requestAnimationFrame(showPreview);
          }
        }}>
        {label}
        <Plus size={18} strokeWidth={1.6} aria-hidden="true" />
      </button>
      <div id={id + "-preview"} className="certificate-preview" aria-hidden={!open} inert={!open}
        onTransitionEnd={event => {
          if (open && event.propertyName === "grid-template-rows") showPreview();
        }}>
        <div>
          {state !== "idle" && (
            <a href={image} target="_blank" rel="noreferrer" className="certificate-mount"
              aria-label={`Buka sertifikat ${name} ukuran penuh di tab baru`}>
              <Image src={image} alt={`Sertifikat ${name} dari ${issuer}`} fill unoptimized />
            </a>
          )}
        </div>
      </div>
    </li>
  );
}
