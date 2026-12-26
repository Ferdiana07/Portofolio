"use client";

import { Check, Copy, Image as Portrait } from "lucide-react";
import { useEffect, useRef, useState } from "react";

async function portraitPng(image: HTMLImageElement) {
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.drawImage(image, 0, 0);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(), "image/png");
  });
}

export default function ContactCopy({ email }: { email?: string }) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");
  const [source, setSource] = useState("");
  const reset = useRef(0);
  useEffect(() => () => clearTimeout(reset.current), []);

  async function copy() {
    try {
      if (email) {
        await navigator.clipboard.writeText(email);
      } else {
        const image = document.querySelector<HTMLImageElement>("#contact .portrait-paint > img")!;
        setSource(image.currentSrc || image.src);
        // Keep the clipboard call inside the tap, including on mobile Safari.
        await navigator.clipboard.write([new ClipboardItem({ "image/png": portraitPng(image) })]);
      }
      setResult("copied");
    } catch {
      setResult("failed");
    }
    clearTimeout(reset.current);
    reset.current = window.setTimeout(() => setResult("idle"), 4500);
  }

  const label = email ? "Salin email" : "Salin potret";
  const Icon = result === "copied" ? Check : email ? Copy : Portrait;
  return (
    <div className={email ? "contact-email" : "contact-stamp"}>
      {email && <span>{email}</span>}
      <button type="button" onClick={copy} aria-label={label} title={label}>
        {!email && (
          <svg className="stamp-ring" viewBox="-50 -50 100 100" aria-hidden="true">
            <circle r="47" />
            <circle r="43.5" strokeDasharray="1 3" />
            <path id="stamp-arc" d="M-33 0A33 33 0 0 1 33 0" fill="none" stroke="none" />
            <text><textPath href="#stamp-arc" startOffset="50%" textAnchor="middle">SALIN POTRET</textPath></text>
            <path d="M-30 12A32 32 0 0 0 -8 31 M8 31A32 32 0 0 0 30 12 M0 27V37 M-5 32H5" />
          </svg>
        )}
        <Icon size={email ? 16 : 21} aria-hidden="true" />
      </button>
      <span role="status">
        {result === "copied" && (email ? "Email tersalin" : "Potret tersalin")}
        {result === "failed" && (email ? "Pilih teks email untuk menyalin" :
          <a href={source} target="_blank" rel="noreferrer">Buka gambar untuk menyalin</a>)}
      </span>
    </div>
  );
}
