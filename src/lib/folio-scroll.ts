import { chapters } from "@/data/journey";
import { createPassages } from "./folio-passages";

export const firstFolio = 3;
const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function folioScroll(
  pane: HTMLElement,
  reduce: MediaQueryList,
  onChapter: (index: number, progress: number, top: number, bottom: number, light: number) => void,
) {
  const sections = chapters.slice(firstFolio).map(({ id }) => pane.querySelector<HTMLElement>("#" + id)!);
  const [works, trail, studies] = sections;
  const passages = createPassages(pane, sections);
  const stage = works.querySelector<HTMLElement>(".works-stage")!;
  const forest = works.querySelector<HTMLElement>(".forest-run")!;
  const track = works.querySelector<HTMLElement>(".works-track")!;
  const woods = [...stage.querySelectorAll<HTMLElement>(".woodline i")];
  let tiles: number[] = [];
  const prints = [...track.children] as HTMLElement[];
  const intro = works.querySelector<HTMLElement>(".works-intro")!;
  const needle = trail.querySelector<SVGGElement>(".compass-hand")!;
  const survey = trail.querySelector<SVGElement>(".survey")!;
  const orbit = studies.querySelector<SVGGElement>(".study-orbit")!;
  const stars = studies.querySelector<HTMLElement>(".star-field")!;
  const thread = trail.querySelector<HTMLElement>(".route")!;
  let offsets: number[] = [];
  let ends: number[] = [];
  let stops: number[] = [];
  let centers: number[] = [];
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
  let drift = 0;
  let lastTurn = -1, lastSpin = -1;
  const sectionAt = (y: number) => offsets.reduce((index, offset, i) => y >= offset ? i : index, 0);

  const drawTrack = () => {
    track.style.transform = `translate3d(${-x}px,0,0)`;
    intro.style.setProperty("--shift", -x + "px");
    woods.forEach((layer, i) => {
      const travel = x * (i ? .68 : .22);
      layer.style.transform = `translate3d(${-(travel % tiles[i])}px,0,0)`;
    });
    prints.forEach((print, i) => {
      const dx = (centers[i] - x - width / 2) / width;
      const edge = Math.sign(dx) * clamp((Math.abs(dx) - .24) / .55);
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
    const inPassage = !reduce.matches && next && y > ends[segment];
    const pass = inPassage ? passages.paint(segment, y, ends[segment], next, dt) : null;
    if (!pass) passages.clear(segment === 1 && distance > 0 && !reduce.matches);
    const i = pass?.chapter ?? sectionAt(y + height * .45);
    // During the zoom the rail reaches dark linen well before the navbar.
    const forestPass = segment === 0 && pass;
    const top = forestPass ? sectionAt(y + height * .5) : pass?.chapter ?? sectionAt(y + 52);
    const bottom = forestPass ? Number(y > ends[0] + (next - ends[0] - height) * .62)
      : pass?.chapter ?? sectionAt(y + height - 50);
    onChapter(firstFolio + i, firstFolio + segment + progress,
      firstFolio + top, firstFolio + bottom, pass?.light ?? 1);
    if (reduce.matches) return;

    let moving = pass?.moving;
    if (distance && (y <= distance || x !== distance)) {
      const target = Math.min(y, distance);
      // Keep the same gentle follow while scrolling, then bring the prints
      // fully to rest. Tiny residual motion can interfere with focus or taps.
      if (target !== trackTarget) {
        trackTarget = target;
        remaining = 370;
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
    // Let the needle and orbits follow the text with a little inertia.
    const targetDrift = Math.min(ends[2], Math.max(offsets[1], y));
    if (Math.abs(targetDrift - drift) > height || Math.abs(targetDrift - drift) < .5) drift = targetDrift;
    else {
      drift += (targetDrift - drift) * (1 - Math.exp(-dt / 96));
      moving = true;
    }
    if (moving) frame = requestAnimationFrame(paint);
    const turn = clamp((drift - offsets[1]) / Math.max(1, ends[1] - offsets[1]));
    if (turn !== lastTurn) {
      lastTurn = turn;
      needle.style.transform = `rotate(${-31 + turn * 106}deg)`;
      survey.style.transform = `rotate(${turn * 14}deg) scale(${1 + turn * .1})`;
      thread.style.transform = `translateY(${-94 * (1 - turn)}%)`;
    }
    const spin = clamp((drift - offsets[2]) / Math.max(1, ends[2] - offsets[2]));
    if (spin !== lastSpin) {
      lastSpin = spin;
      orbit.style.transform = `rotate(${spin * 145}deg)`;
      stars.style.transform = `translateY(${-spin * 21}%) rotate(${spin * 12}deg)`;
    }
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
    tiles = woods.map(layer => Math.max(1, layer.offsetWidth - stage.clientWidth));
    centers = prints.map(print => track.offsetLeft + print.offsetLeft + print.offsetWidth / 2);
    distance = !pinned ? 0 : single ? Math.round(centers[centers.length - 1] - width / 2)
      : Math.max(0, Math.round(track.offsetLeft + track.offsetWidth - width * .94));
    stops = centers.map(center => Math.max(0, Math.min(distance, Math.round(center - width / 2))));
    stops[0] = 0;
    stops[stops.length - 1] = distance;
    works.toggleAttribute("data-forest", pinned);
    works.style.setProperty("--run", distance ? distance + height * .14 + "px" : "0px");
    offsets = sections.map(section => section.offsetTop);
    ends = sections.map((section, i) => offsets[i] + section.offsetHeight - height);
    ends[0] = pinned ? ends[0] - forest.offsetHeight : offsets[1];
    passages.measure(width, height);
    x = Math.min(distance, pane.scrollTop);
    if (distance) drawTrack();
    else {
      for (const node of [track, ...prints, ...woods, needle, orbit, survey, stars]) node.style.removeProperty("transform");
      intro.style.removeProperty("--shift");
      thread.style.removeProperty("transform");
      lastTurn = lastSpin = -1;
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
    if (index < 0 || (Math.abs(centers[index] - x - width / 2) < width * .27 && pane.scrollTop <= distance)) return;
    x = stops[index];
    pane.scrollTop = x;
    drawTrack();
  };
  const observer = new ResizeObserver(measure);
  [pane, stage, track, ...sections].forEach(element => observer.observe(element));
  track.addEventListener("focusin", revealFocus);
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
      track.removeEventListener("focusin", revealFocus);
      pane.removeEventListener("scroll", request);
      pane.removeEventListener("touchstart", touched);
      pane.removeEventListener("scrollend", settle);
      reduce.removeEventListener("change", measure);
    },
  };
}
