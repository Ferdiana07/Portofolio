import { chapters } from "@/data/journey";
import { createPassages } from "./folio-passages";

export const firstFolio = 3;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function folioScroll(
  pane: HTMLElement,
  reduce: MediaQueryList,
  onChapter: (index: number, progress: number, top: number, bottom: number, exposure: number, shadow: number) => void,
) {
  const sections = chapters.slice(firstFolio).map(({ id }) => pane.querySelector<HTMLElement>("#" + id)!);
  const [works] = sections;
  const contactRun = sections[3].querySelector<HTMLElement>(".contact-run")!;
  const passages = createPassages(pane, sections);
  const stage = works.querySelector<HTMLElement>(".works-stage")!;
  const forest = works.querySelector<HTMLElement>(".forest-run")!;
  const track = works.querySelector<HTMLElement>(".works-track")!;
  const woods = [...stage.querySelectorAll<HTMLElement>(".woodline i")];
  let tiles: number[] = [];
  const prints = [...track.children] as HTMLElement[];
  const printEdges: number[] = [];
  const intro = works.querySelector<HTMLElement>(".works-intro")!;
  let offsets: number[] = [];
  let ends: number[] = [];
  let stops: number[] = [];
  let centers: number[] = [];
  const supportsTimeline = CSS.supports("animation-timeline: scroll()") && CSS.supports("animation-range: 0px 100px");
  let nativeTrack = false;
  let single = false;
  let distance = 0;
  let height = 0;
  let width = 0;
  let enabled = false;
  let frame = 0;
  let x = 0;
  let trackTarget = 0;
  let remaining = 0;
  let lastTime = 0;
  const sectionAt = (y: number) => offsets.reduce((index, offset, i) => y >= offset ? i : index, 0);

  const drawTrack = () => {
    if (nativeTrack) return;
    track.style.transform = `translate3d(${-x}px,0,0)`;
    intro.style.transform = single ? "" : `translate3d(${-x}px,-11%,0)`;
    woods.forEach((layer, i) => {
      const travel = x * (i ? .68 : .22);
      layer.style.transform = `translate3d(${-(travel % tiles[i])}px,0,0)`;
    });
    prints.forEach((print, i) => {
      const dx = (centers[i] - x - width / 2) / width;
      const edge = Math.sign(dx) * clamp((Math.abs(dx) - .24) / .55);
      // Off-screen prints stay at the same perspective until they approach.
      if (edge === printEdges[i]) return;
      printEdges[i] = edge;
      print.style.transform = `perspective(1450px) rotateY(${-edge * 18}deg) translateZ(${-90 * edge ** 2}px)`;
    });
  };

  const paint = (now: number) => {
    frame = 0;
    if (!enabled) return;
    const y = Math.max(0, pane.scrollTop);
    // A new wheel gesture starts with one frame of motion, regardless of
    // how long the page has been at rest.
    const dt = now - lastTime > 100 ? 16 : Math.min(65, Math.max(1, now - lastTime));
    lastTime = now;
    const segment = sectionAt(y);
    const next = offsets[segment + 1];
    const progress = next ? clamp((y - offsets[segment]) / (next - offsets[segment])) : 0;
    const pass = reduce.matches || (!distance && y < offsets[1])
      ? null : passages.paint(y, offsets, ends, dt);
    const i = pass?.chapter ?? sectionAt(y + height * .45);
    const top = pass?.top ?? sectionAt(y + 52);
    const bottom = pass?.bottom ?? sectionAt(y + height - 50);
    onChapter(firstFolio + i, firstFolio + segment + progress,
      firstFolio + top, firstFolio + bottom, pass?.exposure ?? 0, pass?.shadow ?? 0);
    if (reduce.matches) return;

    let moving = pass?.moving;
    if (!nativeTrack && distance && x !== Math.min(y, distance)) {
      const target = Math.min(y, distance);
      // Keep the same gentle follow while scrolling, then bring the prints
      // fully to rest. Tiny residual motion can interfere with focus or taps.
      if (target !== trackTarget) {
        trackTarget = target;
        remaining = single ? 310 : 230;
      }
      if (i !== 0 || remaining <= dt || Math.abs(target - x) < .05) {
        remaining = 0;
        x = target;
      } else {
        x = target + (x - target) * (1 - dt / remaining) ** 4;
        remaining -= dt;
        moving = true;
      }
      drawTrack();
    }
    if (moving) frame = requestAnimationFrame(paint);
  };
  const request = () => {
    if (enabled && !frame) frame = requestAnimationFrame(paint);
  };
  const measure = () => {
    height = pane.clientHeight;
    width = pane.clientWidth;
    const style = getComputedStyle(stage);
    const pinned = style.position === "sticky";
    single = pinned && style.flexDirection === "column";
    // On desktop a single scroll timeline keeps the prints and both tree
    // lines attached to the native scroll position, even during main-thread work.
    nativeTrack = supportsTimeline && pinned && !single;
    works.toggleAttribute("data-scroll-track", nativeTrack);
    if (!nativeTrack) tiles = woods.map(layer => Math.max(1, layer.offsetWidth - stage.clientWidth));
    centers = prints.map(print => track.offsetLeft + print.offsetLeft + print.offsetWidth / 2);
    distance = !pinned ? 0 : single ? Math.round(centers[centers.length - 1] - width / 2)
      : Math.max(0, Math.round(track.offsetLeft + track.offsetWidth - width * .94));
    stops = centers.map(center => Math.max(0, Math.min(distance, Math.round(center - width / 2))));
    stops[0] = 0;
    stops[stops.length - 1] = distance;
    works.toggleAttribute("data-forest", pinned);
    if (nativeTrack) {
      works.style.setProperty("--travel", distance + "px");
      prints.forEach((print, i) => print.style.setProperty("--centre", centers[i] - width / 2 + "px"));
    }
    works.style.setProperty("--run", distance ? distance + height * .14 + "px" : "0px");
    offsets = sections.map(section => section.offsetTop);
    ends = sections.map((section, i) => offsets[i] + section.offsetHeight - height);
    // Direct links land on the full portrait. Native scrolling can still reveal
    // content below it on landscape phones with a short viewport.
    offsets[3] += contactRun.offsetHeight;
    ends[0] = pinned ? ends[0] - forest.offsetHeight : offsets[1];
    passages.measure(width, height, nativeTrack, ends[0]);
    x = Math.min(distance, pane.scrollTop);
    if (distance && !nativeTrack) drawTrack();
    else {
      printEdges.length = 0;
      for (const node of [track, ...prints, ...woods]) node.style.removeProperty("transform");
      intro.style.removeProperty("transform");
      if (!distance) passages.clear();
    }
    request();
  };

  let touch = false;
  const touched = () => { touch = true; };
  const settle = () => {
    if (!touch) return;
    touch = false;
    const y = pane.scrollTop;
    if (!enabled || !single || y >= distance || y <= 0) return;
    const top = stops.reduce((a, b) => Math.abs(y - b) < Math.abs(y - a) ? b : a);
    pane.scrollTo({ top, behavior: "smooth" });
  };
  // A keyboard user can tab to the next print before it is in the viewport.
  const revealFocus = (event: FocusEvent) => {
    const target = event.target;
    if (!distance || works.querySelector("dialog") || !(target instanceof HTMLElement) || !target.matches(":focus-visible")) return;
    const index = prints.findIndex(print => print.contains(target));
    const position = nativeTrack ? Math.min(pane.scrollTop, distance) : x;
    if (index < 0 || (Math.abs(centers[index] - position - width / 2) < width * .27 && pane.scrollTop <= distance)) return;
    x = stops[index];
    pane.scrollTop = x;
    drawTrack();
  };
  const revealContact = (event: FocusEvent) => {
    if (event.target instanceof HTMLElement && event.target.matches(":is(a, button):focus-visible")
      && pane.scrollTop < offsets[3] && !reduce.matches) {
      pane.scrollTop = offsets[3];
    }
  };
  const observer = new ResizeObserver(entries => {
    // Expanding an inline certificate only moves the end of this chapter
    // and the contact chapter. Leave the gallery and portrait camera alone.
    if (offsets.length && entries.length === 1 && entries[0].target === sections[2]) {
      ends[2] = offsets[2] + sections[2].offsetHeight - height;
      const contactTop = sections[3].offsetTop;
      offsets[3] = contactTop + contactRun.offsetHeight;
      ends[3] = contactTop + sections[3].offsetHeight - height;
      request();
      return;
    }
    measure();
  });
  [pane, stage, track, ...sections].forEach(element => observer.observe(element));
  track.addEventListener("focusin", revealFocus);
  sections[3].addEventListener("focusin", revealContact);
  pane.addEventListener("scroll", request, { passive: true });
  pane.addEventListener("touchstart", touched, { passive: true });
  pane.addEventListener("scrollend", settle);
  reduce.addEventListener("change", measure);

  return {
    show(index: number, smooth: boolean, focus: boolean) {
      // Direct links can arrive before ResizeObserver's first delivery. Only
      // read the offsets once SceneJourney has enabled the fixed scrollport.
      if (!enabled) measure();
      enabled = true;
      touch = false;
      const i = index - firstFolio;
      const top = offsets[i];
      if (focus) sections[i].focus({ preventScroll: true });
      pane.scrollTo({ top, behavior: smooth && !reduce.matches ? "smooth" : "instant" });
      cancelAnimationFrame(frame);
      paint(performance.now());
    },
    hide() {
      enabled = false;
      passages.clear();
      pane.scrollTop = 0;
      x = 0;
      if (distance) drawTrack();
    },
    dispose() {
      cancelAnimationFrame(frame);
      passages.clear();
      observer.disconnect();
      works.removeAttribute("data-scroll-track");
      track.removeEventListener("focusin", revealFocus);
      sections[3].removeEventListener("focusin", revealContact);
      pane.removeEventListener("scroll", request);
      pane.removeEventListener("touchstart", touched);
      pane.removeEventListener("scrollend", settle);
      reduce.removeEventListener("change", measure);
    },
  };
}
