"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = { children: ReactNode; className?: string };

// Start fully readable in server HTML. Each group runs once, even when an
// expanding certificate moves the following groups across the viewport.
export function FolioReveal({ children, className }: RevealProps) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={reduced ? undefined : "visible"}
      viewport={{ once: true, amount: "some" }}
      variants={{ visible: { transition: { staggerChildren: .095 } } }}
    >
      {children}
    </motion.div>
  );
}

export function InkLine({ children, className, horizontal = false }: RevealProps & { horizontal?: boolean }) {
  return (
    <motion.div
      className={className}
      variants={{
        visible: {
          opacity: [.2, 1],
          transform: [horizontal ? "translateX(-24px)" : "translateY(24px)", "none"],
          transition: { duration: .72, ease: [.19, 1, .32, 1] },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
