import { contactCamera } from "./portrait-zoom";

const clamp = (n: number) => Math.max(0, Math.min(n, 1));

function ease(t: number, from: number, to: number) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

const summitZoom = (t: number) => 1.12 * ease(t, .19, .66);
const nightMix = (t: number) => ease(t, .17, .74);

export function createPassages(pane: HTMLElement, sections: HTMLElement[]) {
  const land = pane.querySelector<HTMLElement>(".landscape")!;
  const terrain = land.querySelector<HTMLElement>(".terrain")!;
  const path = land.querySelector<SVGPathElement>(".trail-path")!;
  const mark = land.querySelector<SVGSVGElement>(".trail-mark")!;
  const glint = mark.querySelector<SVGCircleElement>(".trail-light")!;
  const pollen = land.querySelector<HTMLElement>(".pollen")!;
  const night = land.querySelector<HTMLElement>(".night-paper")!;
  const stars = land.querySelector<HTMLElement>(".firmament")!;
  const orbit = land.querySelector<HTMLElement>(".observatory")!;
  const moon = land.querySelector<HTMLElement>(".lunar-plate")!;
  const shade = land.querySelector<HTMLElement>(".terminator")!;
  const rings = land.querySelector<SVGSVGElement>(".meridians")!;
  const eclipse = land.querySelector<HTMLElement>(".eclipse")!;
  const nightfall = land.querySelector<HTMLElement>(".nightfall")!;
  const caption = sections[2].querySelector<HTMLElement>(".studies-intro")!;
  const contact = contactCamera(sections[3]);
  // Sample the fixed SVG in local coordinates before any animation writes.
  // The marker can now follow the route without asking for layout mid-frame.
  const route = path.getTotalLength();
  const samples = 256;
  const points = Array.from({ length: samples + 1 }, (_, i) => path.getPointAtLength(route * i / samples));
  let lastProgress = -1;
  const stage = sections[0].querySelector<HTMLElement>(".works-stage")!;
  const title = stage.querySelector<HTMLElement>(".works-intro")!;
  const prints = stage.querySelector<HTMLElement>(".works-track")!;
  const woods = stage.querySelector<HTMLElement>(".woodline")!;
  const floor = stage.querySelector<HTMLElement>(".forest-floor")!;
  const sun = woods.querySelector<HTMLElement>(".forest-sun")!;
  let width = 1, height = 1, mapWidth = 1, lunarWidth = 1;
  let narrow = false;
  let nativeForest = false;
  let lastZoom = -1;
  let zoomEnd = 1;
  let magnification = 1;
  let approaching = false;
  let previous = -1;

  function clear() {
    if (lastZoom !== -1) {
      for (const element of [title, prints, woods, floor, sun]) {
        element.style.removeProperty("translate");
        element.style.removeProperty("opacity");
        element.style.removeProperty("scale");
      }
    }
    sections[0].removeAttribute("data-approach");
    sections[0].removeAttribute("data-past");
    land.removeAttribute("data-map");
    land.removeAttribute("data-sky");
    caption.style.removeProperty("opacity");
    contact.clear();
    previous = lastZoom = -1;
    approaching = false;
  }

  function forest(progress: number) {
    // Finish the approach exactly when the sticky stage releases.
    const t = clamp(progress / zoomEnd);
    if (t === lastZoom) return;
    lastZoom = t;
    // Compose vertical travel with the gallery's horizontal transform.
    title.style.translate = `0 ${-62 * ease(t, 0, .74)}svh`;
    title.style.opacity = String(1 - ease(t, .09, .59));
    prints.style.translate = `0 ${-85 * ease(t, 0, .86)}svh`;
    prints.style.opacity = String(1 - ease(t, .17, .72));

    // Only magnify the existing gallery scenery. Its vertical offset and
    // the horizontal phase of both tiles stay fixed throughout the approach.
    if (nativeForest) return;
    const zoom = ease(t, 0, 1);
    woods.style.scale = String(1 + (magnification - 1) * zoom);
    woods.style.opacity = String(.78 + .22 * zoom);
    sun.style.opacity = String(.86 * ease(t, .08, .88));
    floor.style.opacity = String(ease(t, .1, .92));
  }

  // Pan the last surveyed summit to the optical centre. The small brass
  // marker and the incoming lunar disc share a centre during the dissolve.
  function map(progress: number, depart: number, arrive: number) {
    const centre = ease(depart, .025, .398);
    const far = 1 - centre;
    const scale = .94 + progress * .06 + summitZoom(depart);
    const opening = narrow ? 1 - ease(progress, 0, .12) : 0;
    const x = far * width * (narrow ? .35 - .13 * opening : .324) - centre * mapWidth * scale * 51 / 640;
    const y = far * (height * ((progress - .5) * .24 - (narrow ? .1 : 0)) - opening * mapWidth * .45)
      + centre * mapWidth * scale * 225 / 640;
    terrain.style.transform = `translate3d(${x}px,${y}px,0) rotate(${far * (progress - .5) * 16}deg) scale(${scale})`;
    terrain.style.opacity = String(arrive * (1 - ease(depart, .412, .715)) *
      (narrow ? .34 + .66 * centre + .46 * opening : .91));
    pollen.style.opacity = String(arrive * (1 - ease(depart, .22, .52)));
    glint.style.opacity = String(ease(depart, .31, .466));
    mark.style.opacity = String(1 - ease(depart, .47, .586));
    if (progress === lastProgress) return;
    lastProgress = progress;
    const t = progress * samples;
    const i = Math.min(samples - 1, Math.floor(t));
    const a = points[i], b = points[i + 1];
    const px = a.x + (b.x - a.x) * (t - i);
    const py = a.y + (b.y - a.y) * (t - i);
    mark.style.transform = `translate3d(${px * 2}%,${py * 2}%,0) rotate(${progress * 90}deg)`;
  }

  function sky(arrive: number, progress: number, depart: number) {
    const settle = ease(arrive, .615, .965) * (1 - ease(depart, .025, .30));
    const rise = ease(arrive, .473, .723);
    const full = ease(depart, .15, .35);
    const expand = ease(depart, .19, .505) ** 1.6;
    const reading = narrow ? ease(progress, 0, .14) : 0;
    const sideBySide = !narrow && height <= 630;
    // Align the outer brass ring with the left edge of the heading.
    const gutter = Math.max(width * .07, (width - 1380) / 2);
    const desktopX = sideBySide ? width * .375 : gutter + lunarWidth * .86;
    const x = (narrow ? width * (.37 + reading * .105) : desktopX - width / 2) * settle;
    // Leave room for the navbar on short landscape screens.
    const centerY = narrow ? Math.max(height * .19, Math.min(126, height * .35))
      : height * (sideBySide ? .48 : .26);
    const y = (centerY - height / 2) * settle;
    // Start with the exact projected diameter of the marker (48 map units).
    // The illuminated face appears first, then its shadow sweeps into place.
    const seed = mapWidth * (1 + summitZoom(arrive)) * 48 / 640 / lunarWidth;
    const size = seed + (1.24 - seed) * rise - settle * (narrow ? .46 : .29);
    orbit.style.opacity = String(ease(arrive, .398, .541) * (1 - ease(depart, .448, .53))
      * (narrow ? 1 - settle * (.16 + .59 * reading) : 1));
    orbit.style.transform = `translate3d(${x}px,${y}px,0) scale(${size})`;
    // Let the dial slip out of view before the lens fills the screen.
    rings.style.transform = `rotate(${-18 * (1 - rise) + progress * 24 + full * 8}deg)`;
    rings.style.opacity = String(.8 * ease(arrive, .477, .68) * (1 - ease(depart, .17, .29)));
    const phase = 108 - 78 * ease(arrive, .51, .763) + progress * 28 + full * 54;
    shade.style.opacity = String(1 - ease(depart, .215, .31));
    shade.style.transform = `translate3d(${phase}%, ${-16 * rise}%, 0)`;
    moon.style.transform = `scale(${1 + expand * .88 * Math.hypot(width, height) / lunarWidth})`;
    stars.style.opacity = String(ease(arrive, .27, .64) * (1 - ease(depart, .22, .46)));
    eclipse.style.transform = `scale(${.12 + 2.84 * ease(depart, .32, .53)})`;
    eclipse.style.opacity = String(ease(depart, .31, .422) * (1 - ease(depart, .52, .56)));
    nightfall.style.opacity = String(ease(depart, .38, .52));
  }

  return {
    clear,
    measure(w: number, h: number, nativeTrack: boolean, forestStart: number) {
      const travel = sections[0].querySelector<HTMLElement>(".forest-run")!.offsetHeight;
      contact.measure();
      width = w;
      height = h;
      narrow = width <= 960 || height >= width;
      caption.style.removeProperty("opacity");
      mapWidth = terrain.offsetWidth;
      lunarWidth = Math.max(1, orbit.offsetWidth);
      previous = lastZoom = -1;
      magnification = Math.max(1, height * .84 / Math.max(1, woods.offsetHeight));
      zoomEnd = travel ? travel / (travel + height) : 1;
      nativeForest = nativeTrack && travel > 0;
      if (nativeForest) {
        // One range for the zoom, the sunlight and the final linen wash.
        // Start and end share the sticky stage's measured pixel boundaries.
        const style = sections[0].style;
        style.setProperty("--forest-start", forestStart + "px");
        style.setProperty("--forest-range", travel + "px");
        style.setProperty("--forest-scale", String(magnification));
        for (const node of [woods, floor, sun]) {
          node.style.removeProperty("opacity");
          node.style.removeProperty("scale");
        }
      }
    },
    paint(y: number, offsets: number[], ends: number[], dt: number) {
      // Only ease the artwork. Content, links and touch inertia stay native.
      const target = Math.max(ends[0], Math.min(y, offsets[3]));
      const delta = target - previous;
      // Fast swipes through the tunnel can span almost a viewport. Reserve
      // instant jumps for navigation that skips the passage.
      const jump = height * (Math.min(target, previous) >= ends[2] ? 1.5 : .75);
      const snap = previous < 0 || Math.abs(delta) > jump || Math.abs(delta) < .45
        || (nativeForest && target <= offsets[1] - height);
      // Keep touch momentum, but let the desktop camera catch up within a
      // few frames. Native wheel scrolling already supplies its own easing.
      const pos = snap ? target : previous + delta * (1 - Math.exp(-dt / (narrow ? 74 : 34)));
      const last = previous;
      previous = pos;
      const travel = (i: number) => clamp((pos - ends[i]) / Math.max(1, offsets[i + 1] - ends[i]));
      const read = (i: number) => clamp((pos - offsets[i]) / Math.max(1, ends[i] - offsets[i]));
      const trees = travel(0), ascent = travel(1), returnTrip = travel(2);
      // Text follows native scroll, the dial has inertia. Fade before either
      // reaches the caption, including when reversing a fast swipe.
      if (!narrow && height > 630) {
        const leave = (Math.max(y, pos) - ends[2]) / height;
        const opacity = String(ease(ascent, .53, .72) * (1 - ease(leave, 0, .33)));
        if (caption.style.opacity !== opacity) caption.style.opacity = opacity;
      }
      const inForest = y > ends[0] && y < offsets[1];
      if (inForest !== approaching) {
        approaching = inForest;
        sections[0].toggleAttribute("data-approach", approaching);
      }
      if (last !== pos) {
        if (zoomEnd < 1) forest(trees);
        // Stop updating the SVG once the summit has dissolved. A jump via
        // navigation still sets both endpoints in a single frame.
        const mapStart = offsets[1] - height;
        const mapEnd = ends[1] + (offsets[2] - ends[1]) * .76;
        sections[0].toggleAttribute("data-past", pos >= offsets[1] && y >= offsets[1]);
        land.toggleAttribute("data-map", pos >= mapStart && pos <= mapEnd);
        land.toggleAttribute("data-sky", ascent > .22 && returnTrip < .61);
        if (last < 0 || (Math.max(last, pos) >= mapStart && Math.min(last, pos) <= mapEnd)) {
          map(read(1), ascent, ease(pos, offsets[1] - height * .76, offsets[1] + height * .08));
          night.style.opacity = String(nightMix(ascent));
        }
        // Once nightfall covers the moon, leave all sky layers at rest.
        // Including the previous position also handles jumps and reversals.
        const nightEnd = ends[2] + (offsets[3] - ends[2]) * .56;
        if (last < 0 || (Math.max(last, pos) >= ends[1] && Math.min(last, pos) <= nightEnd)) {
          sky(ascent, read(2), returnTrip);
        }
        if (ascent === 1 && returnTrip === 0) contact.warm();
        contact.paint(returnTrip);
      }
      const moving = !snap;
      if (pos < offsets[1] && zoomEnd < 1) {
        return {
          moving, chapter: trees >= zoomEnd ? 1 : 0,
          top: ease(trees, zoomEnd * .86, .97),
          bottom: ease(trees / zoomEnd, .12, 1),
          exposure: .7 * ease(trees, .32, .62) * (1 - ease(trees, .74, .85)),
          shadow: 0,
        };
      }
      const palette = 1 + nightMix(ascent) + ease(returnTrip, .33, .855);
      // Reveal more of the scene through the controls while the text is
      // off screen. The switches follow the same dusk as the lunar surface.
      const passage = ease(ascent, .22, .4) * (1 - ease(ascent, .62, .82));
      const opening = .62 * ease(returnTrip, .14, .35) + .38 * ease(returnTrip, .4, .55);
      const shadow = ease(returnTrip, .3, .51) * (1 - ease(returnTrip, .64, .91));
      return { moving, chapter: Math.round(palette), top: palette, bottom: palette,
        exposure: Math.max(passage, opening), shadow };
    },
  };
}
