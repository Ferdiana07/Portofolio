"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { animate, useMotionValue } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { chapters } from "@/data/journey";
import { CloudPass, OliveLeaves, Swallows } from "./ProfileSky";
import SceneAtmosphere from "./SceneAtmosphere";
import "./atelier.css";
import "./rail.css";
import RailPainting from "./RailPainting";
import { railTravel } from "@/lib/rail-travel";
import { railCamera } from "@/lib/rail-camera";
import StudioProps from "./StudioProps";
import { atelier, descent, chapterBlend, eyeReveal, eyeScale, eyeTarget, eyeTravel, portraitSlice, railPose, sceneTransition, transitionKinds } from "@/lib/scene-transition";

const rulerTicks = Array.from({ length: 61 }, (_, i) => `M${i * 1000 / 60} ${i % 5 === 0 ? 1 : 8}V${i % 5 === 0 ? 23 : 19}`).join(" ");

function Studio() {
  const [lit, setLit] = useState(false);
  return (
    <>
      <div className="atelier-wall" aria-hidden="true">
        <div className="window-light" />
        <div className="branch-shadow" />
        <div className="lamp-glow" />
        {Array.from({ length: 32 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 67}%`, top: `${(i * 53) % 98}%`, animationDelay: `-${i * .71}s` }} />)}
      </div>
      <StudioProps />
      <div className="studio-butterflies" aria-hidden="true">
        {[0, 1, 2].map(i => (
          <span key={i}>
            <svg viewBox="0 0 48 40">
              {["left", "right"].map(side => (
                <g key={side} transform={side === "right" ? "translate(48 0) scale(-1 1)" : undefined}>
                  <g className="butterfly-wing">
                    <path fill="currentColor" stroke="#402414" strokeWidth="2" d="M23 21C19 7 3 1 2 5S4 21 12 22C1 35 20 41 23 23Z" />
                    <path fill="none" stroke="#4b261a" d="M23 22 5 8M23 22 4 14M23 22 10 22M23 22 12 32" />
                    <path fill="#fff3be" d="M4 7h3v3H4zM6 14h2v2H6zM11 27h3v3h-3z" />
                  </g>
                </g>
              ))}
              <path stroke="#312116" fill="none" d="M24 18q0-6-5-10M24 18q0-6 5-10" />
              <ellipse cx="24" cy="22" rx="1.8" ry="9" fill="#372419" />
            </svg>
          </span>
        ))}
      </div>
      <button
        type="button"
        className="studio-lamp"
        aria-label="Lampu studio"
        aria-pressed={lit}
        title={lit ? "Matikan lampu studio" : "Nyalakan lampu studio"}
        onClick={() => setLit(value => !value)}
      >
        <span className="lamp-fixture">
          <span className="lamp-cap" />
          <span className="lamp-shade" />
          <span className="lamp-bulb" />
          <span className="lamp-chain" />
        </span>
      </button>
    </>
  );
}

/** Scroll content first. Desktop wheel advances at an edge; touch layouts also support swiping through the opening. */
export default function SceneJourney({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [scrubStart, setScrubStart] = useState<number>();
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
      const blend = chapterBlend(from, mix);
      const percent = Math.round(blend * 40) * 2.5;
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
      const compactCue = current <= 4 && !panes.length ? "Usap atau pakai panah" : "Pindah pakai panah";
      const text = scrub !== undefined && boundaryStart >= 2
        ? compact.matches ? "Usap lagi untuk lanjut" : "Scroll lagi untuk lanjut"
        : current === 4 ? compact.matches ? "Usap untuk lanjut" : "Scroll untuk menyusuri rute"
        : compact.matches ? compactCue : remaining ? "Scroll isi terlebih dulu" : panes.length ? "Ujung isi · scroll untuk pindah" : "Scroll atau panah untuk pindah";
      if (cue.textContent !== text) cue.textContent = text;
      const state = remaining ? "content" : "edge";
      if (root.dataset.scrollState !== state) root.dataset.scrollState = state;
    };
    const queueCue = () => {
      if (cueFrame) return;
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
    const clouds = root.querySelector<HTMLElement>(".cloud-bank")!;
    const dust = root.querySelector<HTMLElement>(".cloud-dust")!;
    const leaves = root.querySelector<HTMLElement>(".olive-leaves")!;
    const landscape = root.querySelector<HTMLElement>(".provence")!;
    const title = root.querySelector<HTMLElement>(".profile-intro")!;
    const study = root.querySelector<HTMLElement>(".profile-study")!;
    let descending = false;
    const paintDescent = (mix: number) => {
      if (!mix && !descending) return;
      descending = mix > 0;
      const layer = descent(mix);
      bodies[1].style.transform = mix ? `translate3d(0,${-102 * layer.exit}%,0)` : "";
      clouds.style.transform = mix ? `translate3d(0,${104 - mix * 248}%,0)` : "";
      dust.style.transform = mix ? `translate3d(0,${36 - mix * 90}%,0)` : "";
      dust.style.opacity = mix ? String(layer.dust) : "";
      leaves.style.opacity = mix ? String(1 - layer.title) : "";
      landscape.style.opacity = mix ? String(layer.pigment) : "";
      landscape.style.transform = mix ? `translate3d(0,${layer.landscape * 28}%,0)` : "";
      title.style.transform = mix ? `translate3d(0,${layer.title * 100}svh,0)` : "";
      study.style.transform = mix ? `translate3d(0,${layer.study * 100}svh,0)` : "";
    };
    const wind = root.querySelector<HTMLElement>(".atelier-wind")!;
    const leaf = wind.querySelector<HTMLElement>(".atelier-leaf")!;
    const gust = [...wind.querySelectorAll("i")].map((node, i) => ({
      node, phase: i * 2.4, delay: (i * 13 % 31) / 98,
      height: (i * 47 % 100), depth: .35 + (i * 73 % 100) / 100,
    }));
    const wall = root.querySelector<HTMLElement>(".atelier-wall")!;
    const prints = [...wall.parentElement!.querySelectorAll<HTMLElement>(".art-frame")];
    let flying = false;
    const paintAtelier = (mix: number, layer: ReturnType<typeof atelier>) => {
      flying = mix > 0;
      const { exit, near, flight, gallery } = layer;
      bodies[2].style.opacity = mix ? String(1 - exit) : "";
      bodies[2].style.translate = mix ? `0 ${-exit * 10}vh` : "";
      leaves.style.opacity = mix ? String(1 - exit) : "";
      // Each blade banks and flutters independently around a shared gust.
      wind.hidden = !mix || flight === 1;
      if (!wind.hidden) {
        const stride = innerWidth <= 760 ? 2 : 1;
        for (let i = 0; i < gust.length; i += stride) {
          const { node, phase, delay, height, depth } = gust[i];
          const t = (mix - delay) * (1.6 + depth * .55);
          const arc = Math.sin(t * Math.PI);
          const x = 113 - 134 * t + arc * Math.sin(phase + t * 6) * 8;
          const y = height + arc * (Math.sin(phase + t * 5) * 14 - 17) + t * 14;
          const roll = phase + t * (7 + depth * 6);
          node.style.transform = `translate3d(${x}vw,${y}vh,0) rotate(${roll * 38}deg) scale(${depth},${depth * Math.cos(roll)})`;
        }
        const turn = Math.sin(flight * Math.PI * 2) * (1 - near ** 5);
        const scale = .09 + .55 * near + 4.3 * near ** 9;
        leaf.style.transform = `translate(-50%,-50%) translate3d(${(.55 - flight) * 154}vw,${-turn * 15}vh,0) rotate(${flight * 150 - 106}deg) scale(${scale},${scale * (1 - .6 * turn ** 2)})`;
      }
      wall.style.transform = mix ? `scale(${1 + (1 - flight) * .45})` : "";
      bodies[3].style.opacity = mix ? String(gallery) : "";
      prints.forEach((print, i) => {
        const lift = 1 - stagger(gallery, i, prints.length);
        print.style.translate = mix ? `${lift * (i % 2 ? -12 : 12)}vw ${lift * (20 + i * 3)}vh` : "";
        print.style.opacity = mix ? String(1 - lift) : "";
      });
    };
    const railway = railCamera(root);
    const train = railTravel(root, reduce);
    let lastTickCount = -1;
    const update = () => {
      const pose = sceneTransition(camera.get(), chapters.length);
      const railFrame = pose.from === 3 ? railPose(pose.mix) : null;
      const view = railway.paint(pose.mix, railFrame);
      if (pose.from === 3) pose.baseTransform = view;
      paintDescent(pose.from === 1 ? pose.mix : 0);
      const studioMix = pose.from === 2 ? pose.mix : 0;
      const studioFrame = studioMix || flying ? atelier(studioMix) : null;
      if (studioFrame) paintAtelier(studioMix, studioFrame);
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
      // Prepare the gallery at native size behind the opaque painting
      // before the reverse zoom reveals it at high magnification.
      const prepareGallery = railFrame && railFrame.glass < .5;
      panels.forEach((panel, index) => {
        const base = index === pose.from && (railFrame?.approach !== 1 || prepareGallery);
        const overlay = index === pose.to && pose.mix > 0 && (!railFrame || railFrame.arrival > 0);
        const visibility = base || overlay ? "visible" : "hidden";
        if (!base && !overlay && panel.style.visibility === "hidden") return;
        const opacity = base || overlay
          ? String(overlay && railFrame ? railFrame.arrival : overlay && studioFrame && pose.from === 2 ? studioFrame.wall : reveal ? (base ? reveal.portrait : reveal.canvas) : 1) : "0";
        if (panel.style.visibility !== visibility) panel.style.visibility = visibility;
        if (panel.style.opacity !== opacity) panel.style.opacity = opacity;
        if (base || overlay) {
          const zIndex = overlay ? "2" : "1";
          if (panel.style.zIndex !== zIndex) panel.style.zIndex = zIndex;
          panel.style.transform = overlay ? pose.transform : pose.baseTransform;
          panel.style.transformOrigin = pose.origin;
          panel.style.clipPath = overlay ? pose.clip : "none";
          if (railFrame && pose.mix) panel.style.willChange = overlay ? "opacity" : "transform";
          else if (reveal) panel.style.willChange = "opacity";
          else if (pose.mix && pose.from >= 4) panel.style.willChange = overlay ? "transform, clip-path" : "transform";
          else panel.style.removeProperty("will-change");
        } else {
          panel.style.removeProperty("will-change");
          panel.style.removeProperty("transform-origin");
        }
      });
      const progress = pose.progress / (chapters.length - 1);
      // The ruler has 61 discrete strokes. Only resize its clip as a tick passes.
      const tickCount = progress === 1 ? 61 : Math.ceil(progress * 60);
      if (rail && tickCount !== lastTickCount) {
        rail.setAttribute("width", String(Math.max(0, tickCount - .5) * 1000 / 60));
        lastTickCount = tickCount;
      }
      const value = String(Math.round(progress * 100));
      if (progressBar?.getAttribute("aria-valuenow") !== value) progressBar?.setAttribute("aria-valuenow", value);
    };
    const go = (index: number, focus = false, instant = false, reset = false, manual = false) => {
      const target = Math.max(0, Math.min(chapters.length - 1, index));
      if (busy && !instant && scrub === undefined) return;
      setScrubStart(manual ? Math.min(current, target) : undefined);
      cancelAnimationFrame(scrubFrame);
      scrubFrame = 0;
      scrub = undefined;
      animation?.stop();
      const origin = camera.get();
      if (target === 4 && current < 4) train.reset();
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
      if (reset || (current === 1 && target === 2)) {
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
      if (manual && (eye || boundary === 1 || boundary === 2 || boundary === 3)) {
        boundaryStart = boundary;
        gestureOrigin = undefined;
        scrub = origin;
        queueCue();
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
        const duration = boundary === 3 ? Math.max(.42, 4.6 * distance) : boundary === 2 ? Math.max(.45, 2.5 * distance) : boundary === 1 ? Math.max(.4, 1.85 * distance) : eye ? Math.max(.32, 3.65 * distance) : (compact.matches ? .84 : .98) * (.72 + .28 * Math.sqrt(distance));
        animation = animate(camera, target, { duration, ease: eye || boundary === 3 ? "linear" : [.55, 0, .24, 1], onComplete: complete });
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
    let boundaryStart = 0;
    let lastTick = 0;
    let touchRail = false;
    let filteredTarget = 0;
    const tick = (time: number) => {
      scrubFrame = 0;
      if (scrub === undefined) return;
      const delta = scrub - camera.get();
      const dt = Math.min(64, Math.max(1, time - lastTick));
      lastTick = time;
      // Two low-pass stages soften fast finger movements during the paper zoom.
      if (touchRail) filteredTarget += (scrub - filteredTarget) * (1 - Math.exp(-dt / 58));
      if (Math.abs(delta) < (touchRail || boundaryStart === 0 ? .0004 : .003)
        && (!touchRail || Math.abs(filteredTarget - scrub) < .0004)) {
        camera.set(scrub);
        if (Number.isInteger(scrub)) {
          consumedGesture = true;
          // A swipe can still emit touchmove after landing at the boundary.
          start = undefined;
          go(scrub, false, true);
        }
        return;
      }
      const remaining = touchRail ? filteredTarget - camera.get() : delta;
      camera.set(camera.get() + remaining * (1 - Math.exp(-dt / (touchRail ? 74 : 115))));
      scrubFrame = requestAnimationFrame(tick);
    };
    let gestureOrigin: number | undefined;
    const seek = (delta: number, travel: number) => {
      if (reduce.matches || !delta) return false;
      if (scrub === undefined) {
        const next = current + Math.sign(delta);
        if (busy || next < 0 || next > 4 || current > 4 || (!pupil && Math.min(current, next) === 0)) return false;
        go(next, false, false, false, true);
      }
      if (scrub === undefined) return false;
      touchRail = boundaryStart === 3 && travel !== eyeTravel;
      if (!scrubFrame) filteredTarget = camera.get();
      const distance = boundaryStart === 3 ? travel * .64 : boundaryStart === 2 ? travel * .65 : boundaryStart === 1 ? travel * .58 : travel;
      // Limit momentum from a single trackpad flick or swipe.
      // Sustained wheel input can keep advancing the train. Cap individual
      // wheel impulses so a fast trackpad flick still shows the approach.
      if (boundaryStart === 3 && travel === eyeTravel) delta = Math.max(-135, Math.min(135, delta));
      const startPosition = scrub;
      scrub = boundaryStart + eyeTarget(scrub - boundaryStart, delta, distance);
      if (boundaryStart === 2) {
        gestureOrigin ??= startPosition;
        scrub = Math.max(gestureOrigin - .36, Math.min(gestureOrigin + .36, scrub));
      }
      goal = Math.round(scrub);
      if (!scrubFrame) {
        lastTick = performance.now();
        scrubFrame = requestAnimationFrame(tick);
      }
      return true;
    };
    const stepTrain = (direction: number) => current === 4 && train.step(direction);
    const wheel = (event: WheelEvent) => {
      if (root.querySelector("dialog[open]")) return;
      if ((compact.matches && scrub === undefined && current > 4) || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || root.closest("[inert]") || document.documentElement.dataset.intro === "playing") return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 180) { gestureOrigin = undefined; consumedGesture = false; wheelAmount = 0; }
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
        queueCue();
        return; // Never transfer a leftover delta into a transition.
      }
      if (now < contentEdgeUntil) return;
      if (current === 4 && !reduce.matches && train.travel(delta, 900)) return;
      if (seek(delta, eyeTravel)) return;
      if (Math.sign(wheelAmount) !== Math.sign(delta)) wheelAmount = 0;
      wheelAmount += delta;
      if (Math.abs(wheelAmount) < 48) return;
      if (reduce.matches && stepTrain(Math.sign(wheelAmount))) { consumedGesture = true; return; }
      const next = current + Math.sign(wheelAmount);
      wheelAmount = 0;
      if (next < 0 || next >= chapters.length) return;
      consumedGesture = true;
      go(next);
    };
    let start: Touch | undefined;
    const touchStart = (event: TouchEvent) => {
      gestureOrigin = undefined;
      if (event.target instanceof Element && event.target.closest(".art-frame") && !mobilePortrait.matches) { start = undefined; return; }
      start = !root.querySelector("dialog[open]") && (!busy || scrub !== undefined) && current <= 4 && event.touches.length === 1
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
      if (current === 4 && scrub === undefined) {
        // Consume the gesture once, even if the finger keeps moving after arrival.
        if (event.cancelable) event.preventDefault();
        if (Math.abs(dy) < 38) return;
        if (stepTrain(Math.sign(dy))) {
          start = undefined;
          return;
        }
        // Swipe back from the first stop still scrubs the gallery transition.
        if (dy > 0) return;
      }
      if (seek(dy, Math.max(1440, innerHeight * 2.7))) {
        if (event.cancelable) event.preventDefault();
        start = next;
      }
    };
    const touchEnd = (event: TouchEvent) => {
      const first = start;
      start = undefined;
      if (!first || busy || current > 4 || event.touches.length) return;
      const last = event.changedTouches[0];
      const dy = first.clientY - last.clientY;
      if (!reduce.matches && current !== 4) return;
      if (scrollPanes(event.target).some(pane => canScroll(pane, dy))) return;
      if (Math.abs(dy) >= Math.max(current === 4 ? 38 : 55, Math.abs(first.clientX - last.clientX) * 1.4)) {
        if (!stepTrain(Math.sign(dy))) go(current + Math.sign(dy));
      }
    };
    const keyboard = (event: KeyboardEvent) => {
      if (root.querySelector("dialog[open]") || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || root.closest("[inert]") || document.documentElement.dataset.intro === "playing") return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input,textarea,select,button,a,[contenteditable=true],[role=tab]")) return;
      if (!["PageDown", "PageUp", " "].includes(event.key)) return;
      event.preventDefault();
      if (busy && scrub === undefined) return;
      const direction = event.key === "PageUp" || event.shiftKey ? -1 : 1;
      if (scrub !== undefined) return go(boundaryStart + (direction > 0 ? 1 : 0), true);
      const pane = scrollPanes(event.target).find(candidate => canScroll(candidate, direction));
      if (pane) { pane.scrollTop += direction * pane.clientHeight * .8; queueCue(); }
      else if (!stepTrain(direction) && (!compact.matches || current === 4)) go(current + direction, true);
    };
    const configure = () => {
      root.dataset.enhanced = "true";
      root.dataset.navigation = compact.matches ? "arrows" : "scroll";
      document.documentElement.dataset.journey = "on";
      updateCue();
    };
    const resizeEye = () => {
      railway.invalidate();
      if (!eye) { update(); return; }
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
    root.addEventListener("touchmove", touchMove, { passive: false });
    root.addEventListener("touchend", touchEnd, { passive: true });
    document.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("keydown", keyboard);
    document.addEventListener("visibilitychange", visibility);
    root.addEventListener("scroll", queueCue, { passive: true, capture: true });
    const profileResize = new ResizeObserver(queueCue);
    profileResize.observe(study);
    compact.addEventListener("change", configure);
    const reducedChange = () => { if (reduce.matches) go(goal, false, true); };
    reduce.addEventListener("change", reducedChange);
    window.addEventListener("resize", resizeEye);
    window.addEventListener("hashchange", followHash);
    window.addEventListener("popstate", followHash);
    return () => {
      resetPortrait();
      train.dispose();
      animation?.stop(); unsubscribe(); cancelAnimationFrame(initial); cancelAnimationFrame(cueFrame);
      document.removeEventListener("click", anchor, true);
      root.removeEventListener("touchstart", touchStart);
      cancelAnimationFrame(scrubFrame);
      root.removeEventListener("touchmove", touchMove);
      root.removeEventListener("touchend", touchEnd);
      document.removeEventListener("wheel", wheel);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("visibilitychange", visibility);
      root.removeEventListener("scroll", queueCue, true);
      profileResize.disconnect();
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
            {index === 1 && <CloudPass />}
            {index === 2 && <OliveLeaves />}
            {index === 2 ? <div className="provence" aria-hidden="true"><Swallows /></div> : index === 3 ? (
              <Studio />
            ) : index !== 0 && index !== 4 && <SceneAtmosphere chapter={chapters[index].id} />}
            <div className="scene-body" tabIndex={0} role="region" aria-label={chapters[index].label}>{child}</div>
          </div>
        ))}
        <div className="rail-shot" aria-hidden="true" hidden><RailPainting /></div>
        <div className="atelier-wind" aria-hidden="true" hidden>
          {Array.from({ length: 36 }, (_, i) => <i key={i} />)}
          <div className="atelier-leaf" />
        </div>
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
              <button type="button" onClick={() => navigateRef.current(scrubStart ?? active - 1, true)} disabled={scrubStart === undefined && active === 0} aria-label="Bab sebelumnya"><ArrowLeft size={17} /></button>
              <button type="button" onClick={() => navigateRef.current((scrubStart ?? active) + 1, true)} disabled={active === chapters.length - 1} aria-label="Bab berikutnya"><ArrowRight size={17} /></button>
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
