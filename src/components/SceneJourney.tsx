"use client";

import { Children, useEffect, useId, useRef, useState, type ReactNode } from "react";
import { animate, useMotionValue } from "framer-motion";
import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { chapters } from "@/data/journey";
import { CloudPass, OliveLeaves, Swallows } from "./ProfileSky";
import { drawCloseup } from "@/lib/portrait-zoom";
import EyeTunnel from "./EyeTunnel";
import SceneAtmosphere from "./SceneAtmosphere";
import "./atelier.css";
import "./folio.css";
import "./folio-motion.css";
import "./folio-landscape.css";
import { firstFolio, folioScroll } from "@/lib/folio-scroll";
import { atelier, descent, chapterBlend, eyeReveal, eyeScale, eyeTarget, eyeTravel, sceneTransition, transitionKinds } from "@/lib/scene-transition";

const rulerTicks = Array.from({ length: 61 }, (_, i) => `M${i * 1000 / 60} ${i % 5 === 0 ? 1 : 8}V${i % 5 === 0 ? 23 : 19}`).join(" ");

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
    const nightEdges = frame.querySelector<HTMLElement>(".night-edges")!;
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
    chapters.forEach(({ id }, index) => {
      const surface = index < firstFolio ? panels[index] : root.querySelector<HTMLElement>("#" + id)!;
      for (const name of names) surface.style.setProperty(name, palettes[index][name]);
    });
    const folioPane = bodies[firstFolio];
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
      if (!candidates.includes(body) && body.scrollHeight > body.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(body).overflowY)) candidates.push(body);
      return candidates;
    };
    const canScroll = (pane: HTMLElement, direction: number) => direction > 0
      ? pane.scrollTop + pane.clientHeight < pane.scrollHeight - 2 : pane.scrollTop > 2;
    const updateCue = () => {
      if (!cue) return;
      // For the four final chapters only the last screen changes the cue.
      // Avoid a computed style/layout read during every frame of a passage.
      const inFolio = current === firstFolio;
      const panes = inFolio ? [folioPane] : scrollPanes(null);
      const remaining = (inFolio && root.dataset.active !== "contact") || panes.some(pane => canScroll(pane, 1));
      const compactCue = !panes.length ? "Usap atau pakai panah" : "Pindah pakai panah";
      const text = scrub !== undefined && boundaryStart >= 2
        ? compact.matches ? "Usap lagi untuk lanjut" : "Scroll lagi untuk lanjut"
        : current === firstFolio ? root.dataset.active === "contact" && !remaining ? "" : compact.matches ? "Usap untuk lanjut" : "Scroll untuk lanjut"
        : compact.matches ? compactCue : remaining ? "Scroll isi terlebih dulu" : panes.length ? "Ujung isi · scroll untuk pindah" : "Scroll atau panah untuk pindah";
      if (cue.parentElement!.hidden !== !text) cue.parentElement!.hidden = !text;
      if (cue.textContent !== text) cue.textContent = text;
      const state = remaining ? "content" : "edge";
      if (root.dataset.scrollState !== state) root.dataset.scrollState = state;
    };
    const queueCue = () => {
      if (cueFrame) return;
      cueFrame = requestAnimationFrame(() => { cueFrame = 0; updateCue(); });
    };
    const announce = (index: number) => {
      const { id } = chapters[index];
      if (root.dataset.active === id) return;
      root.dataset.active = id;
      setActive(index);
      window.dispatchEvent(new CustomEvent("portfolio:chapter", { detail: id }));
      queueCue();
    };
    const activate = (index: number, interactive = true) => {
      if (index !== current) {
        const focused = document.activeElement;
        if (focused instanceof HTMLElement && panels.some((panel, panelIndex) => panelIndex !== index && panel.contains(focused))) focused.blur();
        current = index;
        if (index < firstFolio) announce(index);
        frame.style.backgroundColor = chapters[index].background;
      }
      panels.forEach((panel, panelIndex) => {
        const selected = panelIndex === index;
        panel.style.pointerEvents = selected && interactive ? "auto" : "none";
        panel.inert = !selected || !interactive;
        panel.setAttribute("aria-hidden", String(!selected));
      });
    };
    const studio = panels[0].querySelector<HTMLElement>(".hero-studio")!;
    const pupil = studio.querySelector<SVGEllipseElement>(".portrait-gaze ellipse");
    const mobilePortrait = matchMedia("(max-width: 700px)");
    const copy = panels[0].querySelector<HTMLElement>(".portrait-hero-content");
    const heading = root.querySelector<HTMLElement>(".hello-heading")!;
    const ink = root.querySelector<SVGPathElement>(".hello-ink")!;
    const words = root.querySelectorAll<HTMLElement>(".hello-word");
    const sun = root.querySelector<SVGElement>(".hello-sun")!;
    const moon = root.querySelector<SVGElement>(".hello-moon")!;
    const bio = [...root.querySelectorAll<HTMLElement>(".hello-details > p")];
    const choices = [...root.querySelectorAll<HTMLElement>(".hello-topics label")];
    const story = root.querySelector<HTMLElement>(".hello-story")!;
    const details = root.querySelector<HTMLElement>(".hello-details");
    const tunnel = frame.querySelector<HTMLElement>(":scope > .eye-tunnel");
    const letters = [...root.querySelectorAll<HTMLElement>(".hello-letter")];
    let scrub: number | undefined;
    let scrubFrame = 0;
    const painting = studio.querySelector<HTMLImageElement>(".portrait-paint > img")!;
    const closeup = panels[0].querySelector<HTMLCanvasElement>(".portrait-closeup")!;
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
      const { x, y, dx, dy } = eye;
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
      drawCloseup(context, painting, eye, mix, reveal);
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
    const galleryTitle = folioPane.querySelector<HTMLElement>(".works-intro")!;
    const galleryTrack = folioPane.querySelector<HTMLElement>(".works-track")!;
    const stroke = galleryTitle.querySelector<HTMLSpanElement>(".works-stroke")!;
    let flying = false;
    const paintAtelier = (mix: number, layer: ReturnType<typeof atelier>) => {
      flying = mix > 0;
      const { exit, near, flight } = layer;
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
      folioPane.style.opacity = mix ? String(layer.light) : "";
      // Translate independently from the horizontal scroll transform. Both
      // entrances follow the same reversible camera as the departing leaves.
      const left = 1 - layer.title;
      galleryTitle.style.translate = mix ? `calc(${-100 * left}% - ${9 * left}vw) 0` : "";
      galleryTrack.style.translate = mix ? `0 ${88 * (1 - layer.prints)}svh` : "";
      stroke.style.scale = mix ? `${layer.underline} 1` : "";
    };
    let lastTickCount = -1;
    const paintProgress = (position: number) => {
      const progress = position / (chapters.length - 1);
      const tickCount = progress === 1 ? 61 : Math.ceil(progress * 60);
      if (rail && tickCount !== lastTickCount) {
        rail.setAttribute("width", String(Math.max(0, tickCount - .5) * 1000 / 60));
        lastTickCount = tickCount;
      }
      const value = String(Math.round(progress * 100));
      if (progressBar?.getAttribute("aria-valuenow") !== value) progressBar?.setAttribute("aria-valuenow", value);
    };
    let lastTop = -1, lastBottom = -1, lastExposure = -1, lastShadow = -1;
    // Keep the camera continuous without forcing inherited colour styles
    // through every navbar descendant for sub-pixel differences in the mix.
    const tone = (value: number) => Math.round(value * 56) / 56;
    const folio = folioScroll(folioPane, reduce, (index, progress, top, bottom, exposure, shadow) => {
      announce(index);
      paintProgress(progress);
      top = tone(top);
      bottom = tone(bottom);
      exposure = tone(exposure);
      shadow = tone(shadow);
      if (lastTop === top && lastBottom === bottom && lastExposure === exposure && lastShadow === shadow) return;
      lastTop = top;
      lastBottom = bottom;
      lastExposure = exposure;
      lastShadow = shadow;
      // Use viewport-aligned linen over scrolling type, then let the actual
      // moon, tunnel and portrait reach the controls during the passage.
      const dusk = Math.min(top, bottom) - firstFolio - 1;
      const night = reduce.matches ? 0 : Math.max(0, Math.min(1, 2 * dusk - 1));
      nightEdges.style.opacity = String(night * (1 - exposure));
      const edgeOpacity = (1 - night) * (1 - exposure) + .27 * exposure;
      chrome.forEach(element => {
        const palette = element.classList.contains("site-nav") ? top : bottom;
        const colorIndex = Math.round(palette);
        const base = Math.floor(palette);
        const blending = base !== palette;
        const blendKey = blending ? String(base) : undefined;
        const entering = element.dataset.folio !== String(colorIndex)
          || element.dataset.paletteBlend !== blendKey;
        if (blending) element.style.setProperty("--palette-mix", (palette - base).toFixed(3));
        element.style.setProperty("--edge-opacity", edgeOpacity.toFixed(3));
        element.style.setProperty("--edge-shadow", shadow.toFixed(3));
        if (!entering) return;
        element.dataset.folio = String(colorIndex);
        if (blendKey) element.dataset.paletteBlend = blendKey;
        else delete element.dataset.paletteBlend;
        if (!blending) element.style.removeProperty("--palette-mix");
        // Blend the materials with scroll, but let the ink finish changing
        // contrast even if the visitor stops exactly at the midpoint.
        for (const name of names) {
          const color = blending && (base !== firstFolio || name !== "--chapter-ink")
            ? `color-mix(in oklab, ${palettes[base][name]}, ${palettes[base + 1][name]} calc(var(--palette-mix) * 100%))`
            : palettes[colorIndex][name];
          const dim = base >= firstFolio + 2 && (name === "--chapter-ground" || name === "--neu-surface");
          element.style.setProperty(name, dim
            ? `color-mix(in oklab, ${color}, #090710 calc(var(--edge-shadow) * 90%))`
            : color);
        }
      });
      lastBlend = -1;
    });
    const update = () => {
      const pose = sceneTransition(camera.get(), panels.length);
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
      panels.forEach((panel, index) => {
        const base = index === pose.from;
        const overlay = index === pose.to && pose.mix > 0;
        const visibility = base || overlay ? "visible" : "hidden";
        if (!base && !overlay && panel.style.visibility === "hidden") return;
        panel.toggleAttribute("data-visible", base || overlay);
        const opacity = base || overlay
          ? String(overlay && studioFrame && pose.from === 2 ? studioFrame.wall : reveal ? (base ? reveal.portrait : reveal.canvas) : 1) : "0";
        if (panel.style.visibility !== visibility) panel.style.visibility = visibility;
        if (panel.style.opacity !== opacity) panel.style.opacity = opacity;
        if (base || overlay) {
          const zIndex = overlay ? "2" : "1";
          if (panel.style.zIndex !== zIndex) panel.style.zIndex = zIndex;
          panel.style.transform = overlay ? pose.transform : pose.baseTransform;
          panel.style.transformOrigin = pose.origin;
          panel.style.clipPath = overlay ? pose.clip : "none";
          if (reveal) panel.style.willChange = "opacity";
          else panel.style.removeProperty("will-change");
        } else {
          panel.style.removeProperty("will-change");
          panel.style.removeProperty("transform-origin");
        }
      });
      paintProgress(pose.progress);
    };
    const go = (index: number, focus = false, instant = false, reset = false, manual = false) => {
      const chapter = Math.max(0, Math.min(chapters.length - 1, index));
      const target = Math.min(firstFolio, chapter);
      if (busy && !instant && scrub === undefined) return;
      if (current === firstFolio && target === firstFolio && !busy) {
        folio.show(chapter, !instant, focus);
        return;
      }
      if (current === firstFolio) folio.hide();
      lastTop = lastBottom = -1;
      nightEdges.style.removeProperty("opacity");
      chrome.forEach(element => {
        delete element.dataset.folio;
        delete element.dataset.paletteBlend;
        element.style.removeProperty("--palette-mix");
        element.style.removeProperty("--edge-opacity");
        element.style.removeProperty("--edge-shadow");
      });
      setScrubStart(manual ? Math.min(current, target) : undefined);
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
      if (reset || (current === 1 && target === 2)) {
        bodies[target].scrollTop = 0;
      }
      const direct = instant || reduce.matches || chapter > firstFolio || Math.abs(target - origin) > 1;
      folioPane.toggleAttribute("data-arrival", direct && chapter === firstFolio && origin <= 2);
      goal = target;
      busy = !direct && Math.abs(camera.get() - target) > .00001;
      root.dataset.transitioning = String(busy);
      chrome.forEach(element => { element.dataset.transitioning = String(busy); });
      activate(manual ? current : target, !busy);
      if (busy && boundary === 0 && pupil) {
        eye = measureEye();
      }
      if (manual && (eye || boundary === 1 || boundary === 2)) {
        boundaryStart = boundary;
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
        if (target === firstFolio) folio.show(chapter, false, focus);
        else if (focus) requestAnimationFrame(() => {
          if (bodies[target].isConnected && !bodies[target].closest("[inert]")) bodies[target].focus({ preventScroll: true });
        });
        // Read scroll geometry on the following frame, never immediately after
        // all panel/theme writes (which forced an expensive synchronous reflow).
        queueCue();
      };
      if (!busy) complete();
      else {
        const distance = Math.min(1, Math.abs(target - origin));
        const duration = boundary === 2 ? Math.max(.45, 2.5 * distance) : boundary === 1 ? Math.max(.4, 1.85 * distance) : eye ? Math.max(.32, 3.65 * distance) : (compact.matches ? .84 : .98) * (.72 + .28 * Math.sqrt(distance));
        animation = animate(camera, target, { duration, ease: eye ? "linear" : [.55, 0, .24, 1], onComplete: complete });
      }
    };
    navigateRef.current = go;
    const followHash = () => {
      const index = chapters.findIndex(chapter => `#${chapter.id}` === location.hash);
      if (index >= 0) go(index, false, true, true);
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
    const tick = (time: number) => {
      scrubFrame = 0;
      if (scrub === undefined) return;
      const delta = scrub - camera.get();
      const dt = Math.min(64, Math.max(1, time - lastTick));
      lastTick = time;
      if (Math.abs(delta) < (boundaryStart === 1 ? .003 : .0004)) {
        camera.set(scrub);
        if (Number.isInteger(scrub)) {
          consumedGesture = true;
          // A swipe can still emit touchmove after landing at the boundary.
          start = undefined;
          go(scrub, false, true);
        }
        return;
      }
      camera.set(camera.get() + delta * (1 - Math.exp(-dt / 115)));
      scrubFrame = requestAnimationFrame(tick);
    };
    const seek = (delta: number, travel: number) => {
      if (reduce.matches || !delta) return false;
      if (scrub === undefined) {
        const next = current + Math.sign(delta);
        if (busy || next < 0 || next > firstFolio || (!pupil && Math.min(current, next) === 0)) return false;
        go(next, false, false, false, true);
      }
      if (scrub === undefined) return false;
      const distance = boundaryStart === 2 ? travel * .8 : boundaryStart === 1 ? travel * .58 : travel;
      scrub = boundaryStart + eyeTarget(scrub - boundaryStart, delta, distance);
      goal = Math.round(scrub);
      if (!scrubFrame) {
        lastTick = performance.now();
        scrubFrame = requestAnimationFrame(tick);
      }
      return true;
    };
    const wheel = (event: WheelEvent) => {
      if (root.querySelector("dialog[open]")) return;
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) || root.closest("[inert]") || document.documentElement.dataset.intro === "playing") return;
      if (!busy && current === firstFolio && (event.deltaY > 0 || folioPane.scrollTop > 1)) {
        if (event.target instanceof Node && folioPane.contains(event.target)) return;
        event.preventDefault();
        folioPane.scrollTop += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
        return;
      }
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
        queueCue();
        return; // Never transfer a leftover delta into a transition.
      }
      if (now < contentEdgeUntil) return;
      if (seek(delta, eyeTravel)) return;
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
      start = !root.querySelector("dialog[open]") && (!busy || scrub !== undefined) && event.touches.length === 1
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
      if (seek(dy, Math.max(1440, innerHeight * 2.7))) {
        if (event.cancelable) event.preventDefault();
        start = next;
      }
    };
    const touchEnd = (event: TouchEvent) => {
      const first = start;
      start = undefined;
      if (!first || busy || event.touches.length) return;
      const last = event.changedTouches[0];
      const dy = first.clientY - last.clientY;
      if (!reduce.matches) return;
      if (scrollPanes(event.target).some(pane => canScroll(pane, dy))) return;
      if (Math.abs(dy) >= Math.max(55, Math.abs(first.clientX - last.clientX) * 1.4)) {
        go(current + Math.sign(dy));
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
      else if (current < firstFolio || direction < 0) go(current + direction, true);
    };
    const configure = () => {
      root.dataset.enhanced = "true";
      root.dataset.navigation = compact.matches ? "arrows" : "scroll";
      document.documentElement.dataset.journey = "on";
      updateCue();
    };
    const resizeEye = () => {
      if (!busy && current === firstFolio) return;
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
    // Within the native scrollport, keep blocking input listeners off its
    // ancestor chain. Only the chrome needs to forward wheel gestures.
    let nativeScroll = false;
    const syncScrollInput = () => {
      const native = folioPane.scrollTop > 1 && current === firstFolio;
      if (native === nativeScroll) return;
      nativeScroll = native;
      if (native) {
        root.removeEventListener("touchmove", touchMove);
        document.removeEventListener("wheel", wheel);
        for (const element of chrome) element.addEventListener("wheel", wheel, { passive: false });
      } else {
        for (const element of chrome) element.removeEventListener("wheel", wheel);
        root.addEventListener("touchmove", touchMove, { passive: false });
        document.addEventListener("wheel", wheel, { passive: false });
      }
    };
    const handleScroll = (event: Event) => {
      if (event.target === folioPane) {
        syncScrollInput();
        if (root.dataset.active !== "contact") return;
      }
      queueCue();
    };
    document.addEventListener("wheel", wheel, { passive: false });
    document.addEventListener("keydown", keyboard);
    document.addEventListener("visibilitychange", visibility);
    root.addEventListener("scroll", handleScroll, { passive: true, capture: true });
    const profileResize = new ResizeObserver(queueCue);
    profileResize.observe(study);
    compact.addEventListener("change", configure);
    const reducedChange = () => {
      lastTop = lastBottom = -1;
      if (reduce.matches) go(goal, false, true);
    };
    reduce.addEventListener("change", reducedChange);
    window.addEventListener("resize", resizeEye);
    window.addEventListener("hashchange", followHash);
    window.addEventListener("popstate", followHash);
    return () => {
      resetPortrait();
      folio.dispose();
      animation?.stop(); unsubscribe(); cancelAnimationFrame(initial); cancelAnimationFrame(cueFrame);
      document.removeEventListener("click", anchor, true);
      root.removeEventListener("touchstart", touchStart);
      cancelAnimationFrame(scrubFrame);
      root.removeEventListener("touchmove", touchMove);
      root.removeEventListener("touchend", touchEnd);
      document.removeEventListener("wheel", wheel);
      for (const element of chrome) element.removeEventListener("wheel", wheel);
      document.removeEventListener("keydown", keyboard);
      document.removeEventListener("visibilitychange", visibility);
      root.removeEventListener("scroll", handleScroll, true);
      profileResize.disconnect();
      compact.removeEventListener("change", configure);
      reduce.removeEventListener("change", reducedChange);
      window.removeEventListener("resize", resizeEye);
      window.removeEventListener("hashchange", followHash);
      window.removeEventListener("popstate", followHash);
      folioPane.removeAttribute("data-arrival");
      delete document.documentElement.dataset.journey;
      nightEdges.style.removeProperty("opacity");
      chrome.forEach(element => {
        delete element.dataset.folio;
        delete element.dataset.paletteBlend;
        element.style.removeProperty("--palette-mix");
        element.style.removeProperty("--edge-opacity");
        element.style.removeProperty("--edge-shadow");
        delete element.dataset.transitioning;
        for (const name of names) element.style.removeProperty(name);
      });
    };
  }, [camera]);

  const scenes = Children.toArray(children);
  const panels = [...scenes.slice(0, firstFolio), scenes.slice(firstFolio)];
  return (
    <div ref={rootRef} className="journey" data-active="top" data-target="top" data-direction="forward" data-motion-paused="false">
      <div className="journey-frame">
        {panels.map((child, index) => (
          <div key={chapters[index].id} className="journey-panel" data-scene={chapters[index].id}>
            {index === 1 && <CloudPass />}
            {index === 2 && <OliveLeaves />}
            {index === 2 ? <div className="provence" aria-hidden="true"><Swallows /></div> : index === 1 && <SceneAtmosphere chapter={chapters[index].id} />}
            <div className="scene-body" tabIndex={0} role="region" aria-label={index === firstFolio ? "Projek sampai kontak" : chapters[index].label}>{child}</div>
          </div>
        ))}
        <div className="atelier-wind" aria-hidden="true" hidden>
          {Array.from({ length: 36 }, (_, i) => <i key={i} />)}
          <div className="atelier-leaf" />
        </div>
        <EyeTunnel />
        <div className="night-edges" aria-hidden="true" />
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
