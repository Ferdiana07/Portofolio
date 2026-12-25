"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { animate, useMotionValue } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { chapters } from "@/data/journey";
import SceneAtmosphere from "./SceneAtmosphere";
import { chapterBlend, eyeReveal, eyeScale, eyeTarget, eyeTravel, portraitSlice, sceneTransition, transitionKinds } from "@/lib/scene-transition";

const rulerTicks = Array.from({ length: 61 }, (_, i) => `M${i * 1000 / 60} ${i % 5 === 0 ? 1 : 8}V${i % 5 === 0 ? 23 : 19}`).join(" ");

/** Scroll content first. Desktop wheel advances at an edge; touch layouts also support swiping through the opening. */
export default function SceneJourney({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  const [active, setActive] = useState(0);
  const rulerId = useId().replaceAll(":", "");
  const navigateRef = useRef<(index: number, focus?: boolean) => void>(() => {});
  const camera = useMotionValue(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const compact = matchMedia("(max-width: 1024px), (pointer: coarse)");
    const panels = [...root.querySelectorAll<HTMLElement>(".journey-panel")];
    const bodies = [...root.querySelectorAll<HTMLElement>(".scene-body")];
    const frame = root.querySelector<HTMLElement>(".journey-frame")!;
    const rail = root.querySelector<SVGRectElement>(".journey-rail rect");
    const progressBar = root.querySelector<HTMLElement>(".journey-rail");
    const cue = root.querySelector<HTMLElement>(".journey-cue-text");
    const chrome = [...document.querySelectorAll<HTMLElement>(".site-nav, .journey-dock")];
    const palettes = chapters.map(chapter => ({
      "--chapter-ground": chapter.background,
      "--chapter-ink": chapter.ink,
      "--chapter-accent": chapter.accent,
      "--chapter-glow": chapter.glow,
      "--neu-light": chapter.neuLight,
      "--neu-dark": chapter.neuDark,
      "--neu-surface": chapter.surface,
    }));
    const names = Object.keys(palettes[0]) as (keyof typeof palettes[number])[];
    panels.forEach((panel, index) => {
      for (const name of names) panel.style.setProperty(name, palettes[index][name]);
    });
    let lastBlend = -1;
    const paintControls = (from: number, to: number, mix: number) => {
      const percent = Math.round(chapterBlend(from, mix) * 1000) / 10;
      const position = from + percent / 100;
      if (lastBlend === position) return;
      lastBlend = position;
      for (const name of names) {
        const a = palettes[from][name];
        const b = palettes[to][name];
        const color = percent === 0 || a === b ? a : percent === 100 ? b
          : `color-mix(in oklab, ${a}, ${b} ${percent}%)`;
        for (const element of chrome) element.style.setProperty(name, color);
      }
    };
    let current = -1;
    let goal = 0;
    let busy = false;
    let animation: { stop: () => void } | undefined;
    let wheelAmount = 0;
    let lastWheel = 0;
    let consumedGesture = false;
    let contentEdgeUntil = 0;
    let cueFrame = 0;

    const scrollPanes = (target: EventTarget | null) => {
      const body = bodies[Math.max(0, current)];
      const candidates: HTMLElement[] = [];
      let node = target instanceof HTMLElement && body.contains(target) ? target : null;
      while (node && body.contains(node)) {
        if (node.scrollHeight > node.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(node).overflowY)) candidates.push(node);
        if (node === body) break;
        node = node.parentElement;
      }
      const list = body.querySelector<HTMLElement>(".certificate-cards-grid");
      for (const pane of [list, body]) {
        if (pane && !candidates.includes(pane) && pane.scrollHeight > pane.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(pane).overflowY)) candidates.push(pane);
      }
      return candidates;
    };
    const canScroll = (pane: HTMLElement, direction: number) => direction > 0
      ? pane.scrollTop + pane.clientHeight < pane.scrollHeight - 2 : pane.scrollTop > 2;
    const updateCue = () => {
      if (!cue) return;
      const panes = scrollPanes(null);
      const remaining = panes.some(pane => canScroll(pane, 1));
      const compactCue = current < 2 && !panes.length ? "Usap atau pakai panah" : "Pindah pakai panah";
      const text = compact.matches ? compactCue : remaining ? "Scroll isi terlebih dulu" : panes.length ? "Ujung isi · scroll untuk pindah" : "Scroll atau panah untuk pindah";
      if (cue.textContent !== text) cue.textContent = text;
      root.dataset.scrollState = remaining ? "content" : "edge";
    };
    const queueCue = () => {
      cancelAnimationFrame(cueFrame);
      cueFrame = requestAnimationFrame(() => { cueFrame = 0; updateCue(); });
    };
    const activate = (index: number, interactive = true) => {
      if (index !== current) {
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && panels.some((panel, panelIndex) => panelIndex !== index && panel.contains(focused))) focused.blur();
        current = index;
        setActive(index);
        root.dataset.active = chapters[index].id;
        const chapter = chapters[index];
        frame.style.backgroundColor = chapter.background;
        window.dispatchEvent(new CustomEvent("portfolio:chapter", { detail: chapter.id }));
      }
      panels.forEach((panel, panelIndex) => {
        const selected = panelIndex === index;
        panel.style.pointerEvents = selected && interactive ? "auto" : "none";
        panel.inert = !selected || !interactive;
        panel.setAttribute("aria-hidden", String(!selected));
      });
    };
    const studio = root.querySelector<HTMLElement>(".hero-studio")!;
    const pupil = root.querySelector<SVGEllipseElement>(".portrait-gaze ellipse");
    const mobilePortrait = matchMedia("(max-width: 700px)");
    const copy = root.querySelector<HTMLElement>(".portrait-hero-content");
    const heading = root.querySelector<HTMLElement>(".hello-heading")!;
    const ink = root.querySelector<SVGPathElement>(".hello-ink")!;
    const words = root.querySelectorAll<HTMLElement>(".hello-word");
    const sun = root.querySelector<SVGElement>(".hello-sun")!;
    const moon = root.querySelector<SVGElement>(".hello-moon")!;
    const bio = [...root.querySelectorAll<HTMLElement>(".hello-details > p")];
    const choices = [...root.querySelectorAll<HTMLElement>(".hello-topics label")];
    const story = root.querySelector<HTMLElement>(".hello-story")!;
    const details = root.querySelector<HTMLElement>(".hello-details");
    const tunnel = root.querySelector<HTMLElement>(".eye-tunnel");
    const letters = [...root.querySelectorAll<HTMLElement>(".hello-letter")];
    let scrub: number | undefined;
    let scrubFrame = 0;
    const painting = studio.querySelector<HTMLImageElement>(".portrait-paint > img")!;
    const closeup = root.querySelector<HTMLCanvasElement>(".portrait-closeup")!;
    const context = closeup.getContext("2d");
    const resetPortrait = () => {
      closeup.style.removeProperty("opacity");
      delete studio.dataset.zoomLayer;
      for (const name of ["opacity", "transform", "transform-origin"]) studio.style.removeProperty(name);
    };
    const measureEye = () => {
      // Measure the unscaled painting, including after a resize mid-gesture.
      resetPortrait();
      const mobile = mobilePortrait.matches;
      const rect = pupil!.getBoundingClientRect();
      const panel = studio.getBoundingClientRect();
      const art = painting.getBoundingClientRect();
      // The mobile gaze can still be returning to neutral. Its SVG coordinates
      // are in the original painting's space, independent of the moving head.
      const x = mobile
        ? art.left - panel.left + art.width * pupil!.cx.baseVal.value / Number(painting.getAttribute("width"))
        : rect.left - panel.left + rect.width / 2;
      const y = mobile
        ? art.top - panel.top + art.height * pupil!.cy.baseVal.value / Number(painting.getAttribute("height"))
        : rect.top - panel.top + rect.height / 2;
      const { width, height } = closeup.getBoundingClientRect();
      // Keep the drawing surface bounded even at 60x magnification.
      const ratio = Math.min(devicePixelRatio, 1920 / Math.max(width, height));
      const w = Math.round(width * ratio);
      const h = Math.round(height * ratio);
      if (closeup.width !== w || closeup.height !== h) {
        closeup.width = w;
        closeup.height = h;
      }
      const bounds = studio.querySelector(".hero-portrait")!.getBoundingClientRect();
      const wrapped = words[words.length - 1].offsetTop > words[0].offsetTop;
      return { mobile, bounds, wrapped, lift: Math.min(height * .2, (details?.offsetHeight ?? 0) / 2), x, y, dx: width / 2 - x, dy: height / 2 - y, width, height,
        left: art.left - panel.left, top: art.top - panel.top, art };
    };
    let eye: ReturnType<typeof measureEye> | undefined;
    const drawPortrait = (mix: number, reveal: ReturnType<typeof eyeReveal>) => {
      if (!eye) return;
      const { x, y, dx, dy, width, height, left, top, art } = eye;
      const scale = eyeScale(mix);
      const tx = dx * reveal.center;
      const ty = dy * reveal.center;
      if (!context || !painting.naturalWidth || !reveal.portrait) return;
      if (eye.mobile) {
        // A single base painting throughout. Only the animated details sit
        // above it, sharing the same pivot and scale until they fade out.
        if (!studio.dataset.zoomLayer) studio.dataset.zoomLayer = "details";
        closeup.style.opacity = "1";
        const fade = Math.min(1, mix / .045);
        studio.style.opacity = String(1 - fade * fade * (3 - 2 * fade));
        if (fade < 1) {
          studio.style.transformOrigin = `${x}px ${y}px`;
          studio.style.transform = `translate3d(${tx}px,${ty}px,0) scale(${scale})`;
        }
      } else {
        closeup.style.opacity = String(Math.min(1, mix / .018));
        studio.style.opacity = String(Math.max(0, 1 - mix / .018));
      }
      const horizontal = portraitSlice((left - x) * scale + x + tx, art.width * scale, width, painting.naturalWidth);
      const vertical = portraitSlice((top - y) * scale + y + ty, art.height * scale, height, painting.naturalHeight);
      context.save();
      context.scale(closeup.width / width, closeup.height / height);
      context.clearRect(0, 0, width, height);
      context.drawImage(painting,
        horizontal.source, vertical.source, horizontal.sourceLength, vertical.sourceLength,
        horizontal.start, vertical.start, horizontal.length, vertical.length);
      if (reveal.closeup < 1 || (eye.mobile && mix < .17)) {
        // Recreate the painting's feathered edges in screen space.
        const { bounds } = eye;
        const l = (bounds.left - x) * scale + x + tx;
        const t = (bounds.top - y) * scale + y + ty;
        const w = bounds.width * scale;
        const h = bounds.height * scale;
        const fade = `rgba(0,0,0,${reveal.closeup})`;
        context.globalCompositeOperation = "destination-in";
        const mask = context.createLinearGradient(0, t, 0, t + h);
        mask.addColorStop(0, eye.mobile ? "transparent" : fade);
        mask.addColorStop(eye.mobile ? .11 : .1, "black");
        mask.addColorStop(.7, "black");
        mask.addColorStop(1, eye.mobile ? "transparent" : fade);
        context.fillStyle = mask;
        context.fillRect(0, 0, width, height);
        if (bounds.left > 0) {
          const side = context.createLinearGradient(l, 0, l + w * .27, 0);
          side.addColorStop(0, fade);
          side.addColorStop(1, "black");
          context.fillStyle = side;
          context.fillRect(0, 0, width, height);
        }
      }
      context.restore();
    };
    // Derive every pose from the camera so reversing never restarts an animation.
    const stagger = (amount: number, index: number, count: number) =>
      Math.max(0, Math.min(1, amount * 1.75 - .75 * index / (count - 1)));
    const paintHello = (reveal: ReturnType<typeof eyeReveal>, lift: number) => {
      sun.style.rotate = `${(reveal.sky - 1) * 42}deg`;
      moon.style.rotate = `${(1 - reveal.sky) * 25}deg`;
      heading.style.transform = `translateY(${lift * (1 - reveal.lift)}px)`;
      heading.style.opacity = String(Math.min(1, reveal.title * 3));
      // Advance the round brush tip along the curve without moving the painted part.
      ink.style.strokeDashoffset = String(1 - reveal.stroke);
      ink.style.opacity = String(Math.min(1, reveal.stroke * 60));
      letters.forEach((letter, i) => {
        // A rolling entrance with a small overshoot, then a quiet hold.
        const t = Math.max(0, Math.min(1, reveal.title * 2.35 - i * 1.35 / (letters.length - 1)));
        const rest = 1 - t;
        const rise = rest * rest * (2.05 * rest - 1.05);
        const tilt = (i % 3 - 1) * 4 - 3;
        letter.style.opacity = String(Math.min(1, t * 2.2));
        letter.style.transform = t === 1 ? "none"
          : `perspective(6em) translate3d(0,${rise * .68}em,0) rotateX(${rise * -68}deg) rotate(${rise * tilt}deg) scale(${1 - .18 * rise})`;
      });
      bio.forEach((line, i) => {
        const t = stagger(reveal.details, i, bio.length);
        line.style.opacity = String(t);
        line.style.transform = `translateY(${(1 - t) * 28}px)`;
      });
      choices.forEach((label, i) => {
        const t = stagger(reveal.topics, i, choices.length);
        label.style.opacity = String(t);
        label.style.transform = `translateY(${(1 - t) * 18}px) scale(${.88 + .12 * t})`;
      });
      story.style.opacity = String(reveal.story);
      story.style.transform = `translateY(${(1 - reveal.story) * 12}px)`;
    };
    const update = () => {
      const pose = sceneTransition(camera.get(), chapters.length);
      paintControls(pose.from, pose.to, pose.mix);
      const reveal = eye && pose.from === 0 ? eyeReveal(pose.mix, eye.wrapped) : null;
      if (eye) {
        if (reveal) {
          drawPortrait(pose.mix, reveal);
          if (reveal.canvas > 0) paintHello(reveal, eye.lift);
          if (copy) copy.style.opacity = String(reveal.copy);
        }
        if (tunnel) {
          tunnel.style.opacity = String(reveal?.tunnel ?? 0);
          tunnel.style.transform = `scale(${.18 * Math.pow(16, reveal?.depth ?? 0)})`;
        }
      }
      if (!busy) root.dataset.transition = pose.kind;
      panels.forEach((panel, index) => {
        const base = index === pose.from;
        const overlay = index === pose.to && pose.mix > 0;
        const visibility = base || overlay ? "visible" : "hidden";
        const opacity = base || overlay
          ? String(reveal ? (base ? reveal.portrait : reveal.canvas) : 1) : "0";
        if (panel.style.visibility !== visibility) panel.style.visibility = visibility;
        if (panel.style.opacity !== opacity) panel.style.opacity = opacity;
        if (base || overlay) {
          const zIndex = overlay ? "2" : "1";
          if (panel.style.zIndex !== zIndex) panel.style.zIndex = zIndex;
          panel.style.transform = overlay ? pose.transform : pose.baseTransform;
          panel.style.transformOrigin = pose.origin;
          panel.style.clipPath = overlay ? pose.clip : "none";
          if (reveal) panel.style.willChange = "opacity";
          else if (pose.mix > .001 && pose.mix < .999) panel.style.willChange = "transform, clip-path";
          else panel.style.removeProperty("will-change");
        } else {
          panel.style.removeProperty("will-change");
          panel.style.removeProperty("transform-origin");
        }
      });
      const progress = pose.progress / (chapters.length - 1);
      rail?.setAttribute("width", String(progress * 1000));
      progressBar?.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    };
    const go = (index: number, focus = false, instant = false, reset = false, manual = false) => {
      const target = Math.max(0, Math.min(chapters.length - 1, index));
      if (busy && !instant && scrub === undefined) return;
      setScrubbing(manual);
      cancelAnimationFrame(scrubFrame);
      scrubFrame = 0;
      scrub = undefined;
      animation?.stop();
      const origin = camera.get();
      const outgoing = current;
      if (Math.abs(target - origin) > .00001) root.dataset.direction = target > origin ? "forward" : "backward";
      root.dataset.target = chapters[target].id;
      const boundary = Math.max(0, Math.min(transitionKinds.length - 1, Math.floor(Math.min(origin, target))));
      root.dataset.transition = transitionKinds[boundary];
      panels.forEach((panel, index) => {
        if (index === target) panel.dataset.transitionRole = "incoming";
        else if (index === outgoing) panel.dataset.transitionRole = "outgoing";
        else delete panel.dataset.transitionRole;
      });
      if (reset) {
        bodies[target].scrollTop = 0;
        bodies[target].querySelector<HTMLElement>(".certificate-cards-grid")?.scrollTo({ top: 0, behavior: "instant" });
      }
      const direct = instant || reduce.matches || Math.abs(target - origin) > 1;
      goal = target;
      busy = !direct && Math.abs(camera.get() - target) > .00001;
      root.dataset.transitioning = String(busy);
      chrome.forEach(element => { element.dataset.transitioning = String(busy); });
      activate(manual ? current : target, !busy);
      if (busy && boundary === 0 && pupil) {
        eye = measureEye();
      }
      if (manual && eye) {
        scrub = origin;
        return;
      }
      const complete = () => {
        camera.set(target);
        update();
        if (eye) {
          eye = undefined;
          resetPortrait();
          ink.style.removeProperty("stroke-dashoffset");
          sun.style.removeProperty("rotate");
          moon.style.removeProperty("rotate");
          for (const node of [copy, heading, ink, ...letters, ...bio, ...choices, story]) {
            node?.style.removeProperty("opacity");
            node?.style.removeProperty("transform");
          }
        }
        busy = false;
        root.dataset.transitioning = "false";
        chrome.forEach(element => { element.dataset.transitioning = "false"; });
        activate(target, true);
        if (focus) requestAnimationFrame(() => {
          if (bodies[target].isConnected && !bodies[target].closest("[inert]")) bodies[target].focus({ preventScroll: true });
        });
        // Read scroll geometry on the following frame, never immediately after
        // all panel/theme writes (which forced an expensive synchronous reflow).
        queueCue();
      };
      if (!busy) complete();
      else {
        const distance = Math.min(1, Math.abs(target - origin));
        const duration = eye ? Math.max(.32, 3.65 * distance) : (compact.matches ? .84 : .98) * (.72 + .28 * Math.sqrt(distance));
        animation = animate(camera, target, { duration, ease: eye ? "linear" : [.55, 0, .24, 1], onComplete: complete });
      }
    };
    navigateRef.current = go;
    const followHash = () => {
      const index = chapters.findIndex(chapter => `#${chapter.id}` === location.hash);
      if (index >= 0) go(index, false, true);
    };
    const anchor = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) return;
      const index = chapters.findIndex(chapter => `#${chapter.id}` === url.hash);
      if (index < 0) return;
      event.preventDefault();
      history.pushState(null, "", url.hash);
      go(index, true, false, true);
    };
    // A short, frame-rate independent tail follows the requested position.
    // Once settled, leave the camera exactly there until the next input.
    let lastTick = 0;
    const tick = (time: number) => {
      scrubFrame = 0;
      if (scrub === undefined) return;
      const delta = scrub - camera.get();
      const dt = Math.min(64, Math.max(1, time - lastTick));
      lastTick = time;
      if (Math.abs(delta) < .0004) {
        camera.set(scrub);
        if (scrub === 0 || scrub === 1) {
          consumedGesture = true;
          go(scrub, false, true);
        }
        return;
      }
      camera.set(camera.get() + delta * (1 - Math.exp(-dt / 115)));
      scrubFrame = requestAnimationFrame(tick);
    };
    const seek = (delta: number, travel: number) => {
      if (reduce.matches || !pupil || !delta) return false;
      if (scrub === undefined) {
        if (busy || !(current === 0 && delta > 0 || current === 1 && delta < 0)) return false;
        go(1 - current, false, false, false, true);
      }
      if (scrub === undefined) return false;
      scrub = eyeTarget(scrub, delta, travel);
      goal = Math.round(scrub);
      if (!scrubFrame) {
        lastTick = performance.now();
        scrubFrame = requestAnimationFrame(tick);
      }
      return true;
    };
    const wheel = (event: WheelEvent) => {
      if ((compact.matches && current > 1) || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || root.closest("[inert]") || document.documentElement.dataset.intro === "playing") return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 180) { consumedGesture = false; wheelAmount = 0; }
      lastWheel = now;
      if (scrub === undefined && (busy || consumedGesture)) return;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (!delta) return;
      if (scrub !== undefined && seek(delta, eyeTravel)) return;
      const pane = scrollPanes(event.target).find(candidate => canScroll(candidate, delta));
      if (pane) {
        pane.scrollTop += delta;
        contentEdgeUntil = now + 140;
        wheelAmount = 0;
        updateCue();
        return; // Never transfer a leftover delta into a transition.
      }
      if (now < contentEdgeUntil || seek(delta, eyeTravel)) return;
      if (Math.sign(wheelAmount) !== Math.sign(delta)) wheelAmount = 0;
      wheelAmount += delta;
      if (Math.abs(wheelAmount) < 48) return;
      const next = current + Math.sign(wheelAmount);
      wheelAmount = 0;
      if (next < 0 || next >= chapters.length) return;
      consumedGesture = true;
      go(next);
    };
    let start: Touch | undefined;
    const touchStart = (event: TouchEvent) => {
      start = (!busy || scrub !== undefined) && current < 2 && event.touches.length === 1
        ? event.touches[0] : undefined;
    };
    const touchMove = (event: TouchEvent) => {
      if (!start || event.touches.length !== 1 || reduce.matches) return;
      const next = event.touches[0];
      const dy = start.clientY - next.clientY;
      if (Math.abs(dy) <= Math.abs(next.clientX - start.clientX)) return;
      if (scrub === undefined && scrollPanes(event.target).some(pane => canScroll(pane, dy))) {
        start = undefined;
        return;
      }
      if (seek(dy, Math.max(1440, innerHeight * 2.7))) start = next;
    };
    const touchEnd = (event: TouchEvent) => {
      const first = start;
      start = undefined;
      if (!first || busy || current > 1 || event.touches.length) return;
      const last = event.changedTouches[0];
      const dy = first.clientY - last.clientY;
      if (!reduce.matches && (current === 0 || dy < 0)) return;
      if (scrollPanes(event.target).some(pane => canScroll(pane, dy))) return;
      if (Math.abs(dy) > Math.max(55, Math.abs(first.clientX - last.clientX) * 1.4)) {
        go(current + Math.sign(dy));
      }
    };
    const keyboard = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || root.closest("[inert]") || document.documentElement.dataset.intro === "playing") return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input,textarea,select,button,a,[contenteditable=true],[role=tab]")) return;
      if (!["PageDown", "PageUp", " "].includes(event.key)) return;
      event.preventDefault();
      if (busy && scrub === undefined) return;
      const direction = event.key === "PageUp" || event.shiftKey ? -1 : 1;
      if (scrub !== undefined) return go(direction > 0 ? 1 : 0, true);
      const pane = scrollPanes(event.target).find(candidate => canScroll(candidate, direction));
      if (pane) { pane.scrollTop += direction * pane.clientHeight * .8; updateCue(); }
      else if (!compact.matches) go(current + direction, true);
    };
    const configure = () => {
      root.dataset.enhanced = "true";
      root.dataset.navigation = compact.matches ? "arrows" : "scroll";
      document.documentElement.dataset.journey = "on";
      updateCue();
    };
    const resizeEye = () => {
      if (!eye) return;
      eye = measureEye();
      update();
    };
    const visibility = () => { root.dataset.hidden = String(document.hidden); };
    configure();
    activate(0);
    update();
    const initial = requestAnimationFrame(followHash);
    const unsubscribe = camera.on("change", update);
    document.addEventListener("click", anchor, true);
    root.addEventListener("touchstart", touchStart, { passive: true });
    root.addEventListener("touchmove", touchMove, { passive: true });
    root.addEventListener("touchend", touchEnd, { passive: true });
    document.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("keydown", keyboard);
    document.addEventListener("visibilitychange", visibility);
    root.addEventListener("scroll", updateCue, { passive: true, capture: true });
    compact.addEventListener("change", configure);
    const reducedChange = () => { if (reduce.matches) go(goal, false, true); };
    reduce.addEventListener("change", reducedChange);
    window.addEventListener("resize", resizeEye);
    window.addEventListener("hashchange", followHash);
    window.addEventListener("popstate", followHash);
    return () => {
      resetPortrait();
      animation?.stop(); unsubscribe(); cancelAnimationFrame(initial); cancelAnimationFrame(cueFrame);
      document.removeEventListener("click", anchor, true);
      root.removeEventListener("touchstart", touchStart);
      cancelAnimationFrame(scrubFrame);
      root.removeEventListener("touchmove", touchMove);
      root.removeEventListener("touchend", touchEnd);
      document.removeEventListener("wheel", wheel);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("visibilitychange", visibility);
      root.removeEventListener("scroll", updateCue, true);
      compact.removeEventListener("change", configure);
      reduce.removeEventListener("change", reducedChange);
      window.removeEventListener("resize", resizeEye);
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("popstate", followHash);
      delete document.documentElement.dataset.journey;
      chrome.forEach(element => {
        delete element.dataset.transitioning;
        for (const name of names) element.style.removeProperty(name);
      });
    };
  }, [camera]);

  return (
    <div ref={rootRef} className="journey" data-active="top" data-target="top" data-direction="forward" data-motion-paused="false">
      <div className="journey-frame">
        {Children.toArray(children).map((child, index) => (
          <div key={chapters[index].id} className="journey-panel" data-scene={chapters[index].id}>
            {index !== 0 && <SceneAtmosphere chapter={chapters[index].id} />}
            <div className="scene-body" tabIndex={0} role="region" aria-label={chapters[index].label}>{child}</div>
          </div>
        ))}
        <div className="eye-tunnel" aria-hidden="true">
          {Array.from({ length: 13 }, (_, i) => (
            <i key={i} style={{ width: `${(11 * 1.31 ** i).toFixed(3)}%` }} />
          ))}
        </div>
        <div className="journey-dock" role="group" aria-label="Kontrol perjalanan">
          <div className="journey-status">
            <span className="journey-current">{chapters[active].label}</span>
            <span className="journey-scroll-cue"><ArrowDown size={13} /><span className="journey-cue-text">Scroll isi terlebih dulu</span></span>
          </div>
          <div className="journey-controls">
            <div className="chapter-arrows">
              <button type="button" onClick={() => navigateRef.current(scrubbing ? 0 : active - 1, true)} disabled={!scrubbing && active === 0} aria-label="Bab sebelumnya"><ArrowLeft size={17} /></button>
              <button type="button" onClick={() => navigateRef.current(scrubbing ? 1 : active + 1, true)} disabled={active === chapters.length - 1} aria-label="Bab berikutnya"><ArrowRight size={17} /></button>
            </div>
          </div>
          <span className="journey-rail" role="progressbar" aria-label="Progres portofolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
            <svg viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true">
              <defs><clipPath id={rulerId}><rect width="0" height="24" /></clipPath></defs>
              <path d={rulerTicks} className="ruler-track" />
              <path d={rulerTicks} clipPath={`url(#${rulerId})`} className="ruler-fill" />
            </svg>
          </span>
        </div>
      </div>
    </div>
  );
}
