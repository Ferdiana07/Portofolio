"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const words = [
  ["en", "Hello"], ["fr", "Bonjour"], ["ja", "今日は"],
  ["it", "Ciao"], ["ko", "안녕하세요"], ["pt", "Olá"], ["zh", "你好"],
  ["id", "Halo"], ["id", "CFS"],
];
const greetingDuration = 650;
const signatureStart = (words.length - 1) * greetingDuration;
const loadingDuration = signatureStart + 560;
const exitStart = loadingDuration + 230;

const totalDuration = 8000;

// Shuffle after hydration so every visit gets a new order without changing server markup.
function staggerLetters(title: HTMLElement) {
  const letters = Array.from(title.children) as HTMLElement[];
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  letters.forEach((letter, index) => {
    letter.style.transitionDelay = `${index * 24}ms`;
  });
}

export default function Intro() {
  const introRef = useRef<HTMLDivElement>(null);
  const releaseRef = useRef<() => void>(() => {});
  const pathname = usePathname();
  const finish = useCallback((keyboard = false) => {
    const focusedIntro = introRef.current?.contains(document.activeElement);
    releaseRef.current();
    if (introRef.current) introRef.current.hidden = true;
    document.documentElement.dataset.intro = "done";
    if (keyboard && focusedIntro) document.querySelector<HTMLElement>(".brand")?.focus({ preventScroll: true });
    try { sessionStorage.setItem("cfs-intro", "seen"); } catch { /* Storage is optional. */ }
  }, []);

  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem("cfs-intro") === "seen"; } catch { /* Private browsing fallback. */ }
    if (pathname !== "/" || seen || window.matchMedia("(prefers-reduced-motion: reduce)").matches || window.location.hash) {
      if (introRef.current) introRef.current.hidden = true;
      document.documentElement.dataset.intro = "done";
      return;
    }
    document.documentElement.dataset.intro = "playing";
    const surfaces = [...document.querySelectorAll<HTMLElement>("main, .site-nav, .footer")]
      .map((element) => ({ element, wasInert: element.inert }));
    surfaces.forEach(({ element }) => { element.inert = true; });
    const release = () => surfaces.forEach(({ element, wasInert }) => { element.inert = wasInert; });

    const screen = introRef.current!;
    const titles = screen.querySelectorAll<HTMLElement>(".intro-greeting");
    titles.forEach(staggerLetters);
    screen.hidden = false;
    screen.focus({ preventScroll: true });

    let disposed = false;
    const start = performance.now();
    let timer: number;
    let current = -1;

    function tick() {
      const elapsed = performance.now() - start;
      const index = Math.min(titles.length - 1, Math.floor(elapsed / greetingDuration));
      if (index !== current) {
        titles[current]?.classList.replace("active", "outgoing");
        titles[index].classList.add("active");
        current = index;
        if (index === titles.length - 1) screen.classList.add("signing");
      }

      if (elapsed >= totalDuration) {
        finish();
        return;
      }
      if (elapsed >= exitStart) {
        const duration = totalDuration - elapsed;
        document.documentElement.style.setProperty("--reveal-duration", `${duration}ms`);
        screen.classList.add("leaving");
        return;
      }
      const next = index === titles.length - 1 ? exitStart : (index + 1) * greetingDuration;
      timer = window.setTimeout(tick, Math.ceil(next - elapsed));
    }
    tick();
    const fallback = window.setTimeout(finish, totalDuration + 1500);
    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
      document.documentElement.style.removeProperty("--reveal-duration");
      release();
    };
    releaseRef.current = cleanup;
    return () => {
      cleanup();
      screen.classList.remove("leaving", "signing");
      titles.forEach((title) => title.classList.remove("active", "outgoing"));
      releaseRef.current = () => {};
    };
  }, [pathname, finish]);

  return (
    <div
      ref={introRef}
      className="intro-screen"
      tabIndex={-1}
      onAnimationEnd={(event) => {
        if (event.animationName === "intro-reveal") finish();
      }}
      aria-label="Membuka portofolio Caesar"
      hidden={pathname !== "/"}
      onKeyDown={(event) => {
        if (event.key === "Escape") finish(true);
      }}
    >
      <div className="intro-title" aria-hidden="true">
        <svg className="intro-orbit" viewBox="0 0 200 200" fill="none">
          <defs>
            <linearGradient id="intro-brass" x1="0" y1="0" x2="1" y2="1">
              <stop stopColor="#ffedc1" />
              <stop offset=".34" stopColor="#cd884f" />
              <stop offset=".64" stopColor="#ffda96" />
              <stop offset="1" stopColor="#ad653a" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="98.8" stroke="#130c09" strokeWidth="2" />
          <circle className="intro-progress" cx="100" cy="100" r="98.8" transform="rotate(-90 100 100)"
            pathLength="1" strokeDasharray="1" strokeDashoffset="1" strokeLinecap="round"
            stroke="url(#intro-brass)" strokeWidth="1.15" style={{ animationDuration: `${loadingDuration}ms` }} />
        </svg>
        {words.map(([lang, word]) => (
          <span className="intro-greeting" lang={lang} key={word}>
            {Array.from(word, (letter, index) => (
              <span key={index}>{letter}</span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}
