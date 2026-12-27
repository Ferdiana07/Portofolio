"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDownToLine, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/portfolio";
import FolioEdge from "./FolioEdge";
import SoundToggle from "./SoundToggle";

const navLinks = [
  { label: "About me", href: "#hello" },
  { label: "Profil & Skill", href: "#about" },
  { label: "Projek", href: "#projects" },
  { label: "Pengalaman", href: "#experience" },
  { label: "Sertifikasi", href: "#certifications" },
  { label: "Kontak", href: "#contact" },
];

const mobileLinks = [{ label: "Beranda", href: "#top" }, ...navLinks];

function CompassRose() {
  return (
    <svg viewBox="-90 -90 180 180" className="index-compass" fill="none" stroke="currentColor" aria-hidden="true">
      <circle r="72" />
      <circle r="65" strokeDasharray="1 4.105" strokeWidth="6" />
      <circle r="57" />
      <circle r="31" strokeDasharray="1 3" />
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`rotate(${45 * i}) scale(${i % 2 ? .58 : 1})`}>
          <path d="M-10 -10 0 -80 10 -10 0 0Z" />
          <path d="M0 -80 10 -10 0 0Z" fill="currentColor" />
        </g>
      ))}
      <circle r="8" fill="#f3e7cc" />
      <circle r="3" fill="currentColor" />
    </svg>
  );
}

const mobileMenuVariants = {
  hidden: { opacity: 0, y: -10, scale: 0.947 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.42, ease: [0.16, 1, 0.3, 1] as const, staggerChildren: 0.035 },
  },
  exit: { opacity: 0, y: -8, scale: 0.99, transition: { duration: 0.2, ease: [0.4, 0, 1, 1] as const } },
};

const mobileItemVariants = {
  hidden: { opacity: 0, y: 9 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.16, 1, 0.3, 1] as const } },
};

export default function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const reduceMotion = useReducedMotion();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const linkHref = (href: string) => isHome ? href : href === "#top" ? "/" : href === "#projects" || href === "#experience" ? href.replace("#", "/") : `/${href}`;
  const isActive = (href: string) => isHome ? (activeSection || "top") === href.slice(1) : pathname === href.replace("#", "/");

  useEffect(() => {
    if (!isOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setIsOpen(false); menuButtonRef.current?.focus(); }
      if (event.key === "Tab") {
        const controls = [...(headerRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])]
          .filter((element) => element.getClientRects().length > 0);
        const first = controls[0]; const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    const closeOnDesktop = () => { if (window.innerWidth > 1024) setIsOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop, { passive: true });
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const surfaces = [...document.querySelectorAll<HTMLElement>("main, .footer")].map((element) => ({ element, inert: element.inert }));
    document.body.style.overflow = "hidden";
    surfaces.forEach(({ element }) => { element.inert = true; });
    return () => {
      document.body.style.overflow = previousOverflow;
      surfaces.forEach(({ element, inert }) => { element.inert = inert; });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isHome) return;
    const onChapter = (event: Event) => setActiveSection((event as CustomEvent<string>).detail === "top" ? "" : (event as CustomEvent<string>).detail);
    window.addEventListener("portfolio:chapter", onChapter);
    const sections = ["top", ...navLinks.map((link) => link.href.slice(1))]
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => Boolean(section));

    const observer = new IntersectionObserver(
      (entries) => {
        if (document.documentElement.dataset.journey === "on") return;
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visibleEntry) return;
        setActiveSection(visibleEntry.target.id === "top" ? "" : visibleEntry.target.id);
      },
      { rootMargin: "-32% 0px -58% 0px", threshold: [0, 0.35, 0.7] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => { observer.disconnect(); window.removeEventListener("portfolio:chapter", onChapter); };
  }, [isHome]);

  return (
    <header ref={headerRef} className="site-nav" data-surface={isHome ? "home" : "catalogue"}>
      {isHome && <FolioEdge />}
      <div className="site-shell nav-inner">
        <Link href={isHome ? "#top" : "/"} className="brand" onClick={() => setIsOpen(false)} aria-label={`CFS. ${profile.name}, kembali ke atas`}>
          <span className="brand-monogram">CFS</span>
          <span className="brand-dot">.</span>
        </Link>

        <div className="header-sound"><SoundToggle /></div>
        <nav className="desktop-nav" aria-label="Navigasi utama">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={linkHref(link.href)}
              className={`nav-item${isActive(link.href) ? " is-active" : ""}`}
              aria-current={isActive(link.href) ? isHome ? "location" : "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          ref={menuButtonRef}
          type="button"
          className="menu-button"
          onClick={() => setIsOpen((open) => !open)}
          aria-label={isOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          <span className={`menu-glyph${isOpen ? " is-open" : ""}`} aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>


      <AnimatePresence>
        {isOpen && (
          <motion.div key="shade" className="menu-shade" aria-hidden="true"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : .22 }}
            onClick={() => { setIsOpen(false); menuButtonRef.current?.focus(); }} />
        )}
        {isOpen && (
          <motion.nav
            key="chapters"
            id="mobile-navigation"
            className="mobile-nav"
            aria-label="Navigasi mobile"
            variants={mobileMenuVariants}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            exit={reduceMotion ? undefined : "exit"}
          >
            <div className="index-heading">
              <span>Daftar isi</span>
              <CompassRose />
            </div>
            {mobileLinks.map((link, index) => (
              <motion.div className="index-entry" key={link.href} variants={reduceMotion ? undefined : mobileItemVariants}>
                <Link
                  href={linkHref(link.href)}
                  className={isActive(link.href) ? "is-active" : undefined}
                  aria-current={isActive(link.href) ? isHome ? "location" : "page" : undefined}
                  onClick={() => setIsOpen(false)}
                >
                  <span className="index-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  {link.label}
                  {isActive(link.href) ? (
                    <svg className="index-mark" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 0C13 9 15 11 24 12 15 13 13 15 12 24 11 15 9 13 0 12 9 11 11 9 12 0Z" />
                    </svg>
                  ) : <ArrowUpRight aria-hidden="true" size={17} strokeWidth={1.5} />}
                </Link>
              </motion.div>
            ))}
            <motion.div className="index-foot" variants={reduceMotion ? undefined : mobileItemVariants}>
              <a
                href={profile.resume}
                target="_blank"
                rel="noreferrer"
                className="mobile-cv-link"
                onClick={() => setIsOpen(false)}
              >
                <ArrowDownToLine size={17} aria-hidden="true" /> Buka CV <span>PDF</span>
              </a>
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
