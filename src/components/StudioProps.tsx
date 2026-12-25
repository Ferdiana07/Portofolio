"use client";

import { useRef, useState, type PointerEvent } from "react";
import "./studio-props.css";

const messages = [
  "Still learning, still building.",
  "Good things take time.",
  "Make it work. Make it yours.",
  "One sketch at a time.",
];

function StudioNote() {
  const [page, setPage] = useState(0);
  const drag = useRef({ x: 0, y: 0, moved: false });

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const note = event.currentTarget;
    if (!note.hasPointerCapture(event.pointerId)) return;
    const x = event.clientX - drag.current.x;
    const y = event.clientY - drag.current.y;
    if (!drag.current.moved && Math.hypot(x - note.offsetLeft, y - note.offsetTop) < 5) return;
    drag.current.moved = true;
    note.style.left = Math.max(1, Math.min(99 - note.offsetWidth / innerWidth * 100, x / innerWidth * 100)) + "%";
    note.style.top = Math.max(95, Math.min(innerHeight - note.offsetHeight - 105, y)) / innerHeight * 100 + "%";
  };

  return (
    <button type="button" className="studio-note" title="Klik untuk mengganti catatan, seret untuk memindahkan"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return;
        const note = event.currentTarget;
        drag.current = { x: event.clientX - note.offsetLeft, y: event.clientY - note.offsetTop, moved: false };
        note.setPointerCapture(event.pointerId);
      }}
      onPointerMove={move}
      onClick={event => {
        if (event.detail && drag.current.moved) return;
        setPage(value => (value + 1) % messages.length);
      }}
    >
      <span key={page} aria-live="polite">{messages[page]}</span>
    </button>
  );
}

export default function StudioProps() {
  return (
    <>
      <div className="studio-ivy" aria-hidden="true" />
      <StudioNote />
    </>
  );
}

export function Doodles() {
  return (
    <svg className="studio-doodles" aria-hidden="true" viewBox="0 0 1000 410" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path pathLength="1" d="M418 54Q356 7 281 61m9-22-11 23 25 1" />
      <path pathLength="1" d="M597 48c30-36 88-32 72-6-15 20-35-20 7-11q23 6 39 29m-23-8 24 10-2-22" />
      <path pathLength="1" d="M297 380q62 27 89-6c16-21-21-20-12 1q21 33 77-21m-24 6 26-9-8 24" />
    </svg>
  );
}
