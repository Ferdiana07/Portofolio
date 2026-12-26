"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function ContactCopy({ email }: { email: string }) {
  const [result, setResult] = useState<"idle" | "copied" | "failed">("idle");
  const reset = useRef(0);
  useEffect(() => () => clearTimeout(reset.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setResult("copied");
    } catch {
      setResult("failed");
    }
    clearTimeout(reset.current);
    reset.current = window.setTimeout(() => setResult("idle"), 4500);
  }

  const Icon = result === "copied" ? Check : Copy;
  return (
    <div className="contact-email">
      <span>{email}</span>
      <button type="button" onClick={copy} aria-label="Salin email" title="Salin email">
        <Icon size={16} aria-hidden="true" />
      </button>
      <span role="status">
        {result === "copied" && "Email tersalin"}
        {result === "failed" && "Pilih teks email untuk menyalin"}
      </span>
    </div>
  );
}
