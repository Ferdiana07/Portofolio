"use client";

import Image from "next/image";
import { useEffect, useId, useRef, type CSSProperties } from "react";

const painting = "/images/caesar-gouache-restored.webp";

// Keep the canvas still. The head is a cropped layer and only the eye strip uses SVG.
function PaintedPortrait({ artRef }: { artRef: React.RefObject<HTMLDivElement | null> }) {
  const id = useId();
  return (
    <div className="portrait-paint" ref={artRef} style={{ "--portrait-source": `url(${painting})` } as CSSProperties}>
      <Image src={painting} width={1679} height={937} unoptimized loading="eager" fetchPriority="high"
        alt="Potret lukis Caesar Ferdiana Suwandi dengan jas gelap" draggable={false} />
      <div className="portrait-head" aria-hidden="true">
        <svg viewBox="730 315 220 45" className="portrait-lids">
          {/* The openings and corners are fixed in the 1679 ? 937 painting. */}
          <clipPath id={`${id}-lids`}>
            <path d="M743 341 Q769 317 797 344 C778 344 767 350 743 341Z" />
            <path d="M877 344 Q904 319 933 341 C913 350 897 348 877 344Z" />
          </clipPath>
          <linearGradient id={`${id}-white`} x1="0" y1="0" x2="1" y2="0">
            <stop stopColor="#896455" stopOpacity="0" />
            <stop offset=".21" stopColor="#b69686" />
            <stop offset=".49" stopColor="#c4a695" />
            <stop offset=".79" stopColor="#a48979" />
            <stop offset="1" stopColor="#794a38" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`${id}-eye-shade`} gradientUnits="userSpaceOnUse" x1="0" y1="329" x2="0" y2="348">
            <stop stopColor="#281613" stopOpacity=".85" />
            <stop offset=".56" stopColor="#40211d" stopOpacity=".12" />
            <stop offset=".79" stopColor="#42241c" stopOpacity=".03" />
            <stop offset="1" stopColor="#502b20" stopOpacity=".38" />
          </linearGradient>
          <radialGradient id={`${id}-iris-edge`}>
            <stop offset=".88" stopColor="white" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}-irises`} maskUnits="userSpaceOnUse" x="750" y="318" width="175" height="34">
            <ellipse cx="767.4" cy="334" rx="13.65" ry="12.9" fill={`url(#${id}-iris-edge)`} />
            <ellipse cx="907" cy="335" rx="13.8" ry="12.9" fill={`url(#${id}-iris-edge)`} />
          </mask>
          <radialGradient id={`${id}-pupil`}>
            <stop stopColor="#130d0b" stopOpacity=".82" />
            <stop offset=".6" stopColor="#1a100e" stopOpacity=".62" />
            <stop offset="1" stopColor="#291815" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-upper-lids`}>
            <path d="M736 311H803V343 Q770 353 736 341Z M872 311H938V341 Q910 355 872 345Z" />
          </clipPath>
          <linearGradient id={`${id}-lid-shadow`} gradientUnits="userSpaceOnUse" x1="0" y1="329" x2="0" y2="347">
            <stop stopColor="#351e18" stopOpacity=".7" />
            <stop offset=".62" stopColor="#763824" stopOpacity=".1" />
            <stop offset="1" stopColor="#351e18" stopOpacity=".54" />
          </linearGradient>
          <g clipPath={`url(#${id}-lids)`}>
            <rect x="743" y="326" width="54" height="24" fill={`url(#${id}-white)`} />
            <rect x="877" y="326" width="56" height="24" fill={`url(#${id}-white)`} />
            <rect x="877" y="326" width="56" height="24" fill="#331f24" opacity=".28" />
            <g className="portrait-gaze">
              <image href={painting} width="1679" height="937" mask={`url(#${id}-irises)`} />
              <ellipse cx="767.4" cy="336" rx="7" ry="6.7" fill={`url(#${id}-pupil)`} />
              <ellipse cx="907" cy="337" rx="7" ry="6.7" fill={`url(#${id}-pupil)`} />
            </g>
            <rect x="730" y="326" width="220" height="24" fill={`url(#${id}-eye-shade)`} />
            {/* The skin below each eye supplies the lids without copying eyebrow hairs. */}
            <g className="portrait-blink">
              <g clipPath={`url(#${id}-upper-lids)`}>
                <image href={painting} y="-24" width="1679" height="937" />
                <rect x="730" y="315" width="220" height="45" fill={`url(#${id}-lid-shadow)`} />
              </g>
              <path d="M736 340 Q770 352 803 342 M872 344 Q910 354 938 340"
                fill="none" stroke="#381d19" strokeWidth="2.4" strokeOpacity=".85" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

export default function HeroPortrait() {
  const artRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const art = artRef.current;
    const hero = art?.closest<HTMLElement>(".dream-hero");
    const head = art?.querySelector<HTMLElement>(".portrait-head");
    const gaze = head?.querySelector<SVGGElement>(".portrait-gaze");
    if (!hero || !art || !head || !gaze) return;

    const section = hero.closest<HTMLElement>("section")!;
    const journey = hero.closest<HTMLElement>(".journey");
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    const noHover = matchMedia("(hover: none), (pointer: coarse)");
    let frame = 0;
    let returnTimer = 0;
    let glanceTimer = 0;
    let active = false;
    let bounds: DOMRect | undefined;
    let focusDistance = 0;
    let glanceIndex = 0;
    let targetX = 0, targetY = 0;
    let turnX = 0, turnY = 0;
    let aimX = 0, aimY = 0;
    let headX = 0, headY = 0, eyeX = 0, eyeY = 0;
    let lastTime = 0;

    // Smooth both layers in source coordinates and stop when the pose settles.
    const paint = (time: number) => {
      frame = 0;
      const dt = lastTime ? Math.min(64, time - lastTime) : 16;
      lastTime = time;
      const follow = (current: number, target: number, duration: number) =>
        Math.abs(target - current) < .002 ? target : current + (target - current) * (1 - Math.exp(-dt / duration));
      // The eyes lead. The head eases toward their direction rather than snapping
      // to each new mouse sample. The head turns over a wider range than the eyes.
      const gazeMoving = eyeX !== targetX || eyeY !== targetY;
      eyeX = follow(eyeX, targetX, 78);
      eyeY = follow(eyeY, targetY, 78);
      // Filter the turn twice so a reversal eases through the previous pose.
      aimX = follow(aimX, turnX, 110);
      aimY = follow(aimY, turnY, 125);
      headX = follow(headX, aimX, 140);
      headY = follow(headY, aimY, 155);

      const scale = (bounds?.width ?? 0) / 1679;
      head.style.transform = `translateY(${headY * 3 * scale}px) rotate(${headX * 2.1}deg)`;
      if (gazeMoving) {
        // Only the feathered iris samples move. Leave the whites and eyelids at rest.
        gaze.setAttribute("transform", `translate(${(eyeX * 9.5).toFixed(3)} ${(eyeY * 3.5).toFixed(3)})`);
      }
      if (headX !== turnX || headY !== turnY || aimX !== turnX || aimY !== turnY
        || eyeX !== targetX || eyeY !== targetY) {
        frame = requestAnimationFrame(paint);
      } else lastTime = 0;
    };

    const center = () => {
      if (noHover.matches) return;
      clearTimeout(returnTimer);
      turnX = turnY = targetX = targetY = 0;
      if (active && !frame && (headX || headY || eyeX || eyeY)) frame = requestAnimationFrame(paint);
    };

    const reset = () => {
      clearTimeout(returnTimer);
      cancelAnimationFrame(frame);
      frame = lastTime = 0;
      turnX = turnY = targetX = targetY = aimX = aimY = headX = headY = eyeX = eyeY = 0;
      glanceIndex = 0;
      bounds = undefined;
      head.style.removeProperty("transform");
      gaze.removeAttribute("transform");
    };

    const measure = () => {
      if (!bounds) {
        bounds = art.getBoundingClientRect();
        focusDistance = bounds.width * 64 / 1679;
      }
      return bounds;
    };

    // Go directly from left to right, then rest in the centre.
    const directions = [-.8, .8, 0];
    const glance = () => {
      if (!active || !noHover.matches) return;
      measure();
      targetX = directions[glanceIndex];
      turnX = targetX * .8;
      targetY = turnY = 0;
      glanceIndex = (glanceIndex + 1) % directions.length;
      if (!frame) frame = requestAnimationFrame(paint);
      glanceTimer = window.setTimeout(glance, targetX === 0 ? 2300 : 1850);
    };

    const inputChanged = () => {
      clearTimeout(glanceTimer);
      reset();
      if (active && noHover.matches) glanceTimer = window.setTimeout(glance, 1400);
    };

    const sync = () => {
      const enabled = motion.matches
        && !document.hidden
        && document.documentElement.dataset.intro !== "playing"
        && (!journey || (journey.dataset.active === section.id && !hero.hasAttribute("data-zooming")
          && journey.dataset.motionPaused !== "true"
          && journey.dataset.transitioning !== "true"));
      if (active === enabled) return;
      active = enabled;
      inputChanged();
    };

    const track = (event: MouseEvent) => {
      if (!active || noHover.matches || (event instanceof PointerEvent && event.pointerType === "touch")) return;
      clearTimeout(returnTimer);
      const area = measure();
      if (!focusDistance) return;
      const dx = event.clientX - area.left - area.width * 837 / 1679;
      const dy = event.clientY - area.top - area.height * 335 / 937;
      // Respond within a single eye spacing. A diagonal glance still fits
      // inside the same ellipse as a horizontal or vertical glance.
      const reach = Math.hypot(dx, dy, focusDistance);
      targetX = dx / reach;
      targetY = dy / reach;
      // A short glance across the face should barely move the neck.
      const turnDistance = Math.hypot(dx, dy, focusDistance * 4);
      turnX = dx / turnDistance;
      turnY = dy / turnDistance;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    // Embedded previews may briefly lose focus between mouse samples.
    const leave = () => {
      if (noHover.matches) return;
      clearTimeout(returnTimer);
      returnTimer = window.setTimeout(center, 900);
    };
    const invalidateBounds = () => { bounds = undefined; };
    const observer = new MutationObserver(sync);
    observer.observe(hero, { attributes: true, attributeFilter: ["data-zooming"] });
    if (journey) observer.observe(journey, {
      attributes: true,
      attributeFilter: ["data-active", "data-motion-paused", "data-transitioning"],
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-intro"] });
    const resize = new ResizeObserver(invalidateBounds);
    resize.observe(hero);
    // Capture mouse movement even over interactive overlays in the preview.
    window.addEventListener("mousemove", track, { capture: true, passive: true });
    window.addEventListener("pointermove", track, { capture: true, passive: true });
    document.documentElement.addEventListener("mouseleave", leave);
    window.addEventListener("scroll", invalidateBounds, { capture: true, passive: true });
    window.addEventListener("blur", leave);
    window.addEventListener("keydown", center);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    noHover.addEventListener("change", inputChanged);
    sync();

    return () => {
      clearTimeout(glanceTimer);
      reset();
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("mousemove", track, true);
      window.removeEventListener("pointermove", track, true);
      document.documentElement.removeEventListener("mouseleave", leave);
      window.removeEventListener("scroll", invalidateBounds, true);
      window.removeEventListener("blur", leave);
      window.removeEventListener("keydown", center);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      noHover.removeEventListener("change", inputChanged);
    };
  }, []);

  return (
    <>
      <div className="hero-studio">
        <figure className="hero-portrait">
          <div className="hero-portrait-art">
            <PaintedPortrait artRef={artRef} />
          </div>
        </figure>
        <div className="hero-studio-light" aria-hidden="true" />
        <div className="hero-dust" aria-hidden="true"><i /><i /><i /></div>
      </div>
      <canvas className="portrait-closeup" aria-hidden="true" />
    </>
  );
}
