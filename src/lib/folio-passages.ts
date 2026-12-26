const clamp = (n: number) => Math.max(0, Math.min(n, 1));

function ease(t: number, from: number, to: number) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

export function createPassages(pane: HTMLElement, sections: HTMLElement[]) {
  const land = pane.querySelector<HTMLElement>(".landscape")!;
  const terrain = land.querySelector<HTMLElement>(".terrain")!;
  const path = land.querySelector<SVGPathElement>(".trail-path")!;
  const mark = land.querySelector<SVGSVGElement>(".trail-mark")!;
  const night = land.querySelector<HTMLElement>(".night-paper")!;
  const stars = land.querySelector<HTMLElement>(".firmament")!;
  const orbit = land.querySelector<HTMLElement>(".observatory")!;
  const moon = land.querySelector<HTMLElement>(".lunar-plate")!;
  const shade = land.querySelector<HTMLElement>(".terminator")!;
  const rings = land.querySelector<SVGSVGElement>(".meridians")!;
  const stock = land.querySelector<HTMLElement>(".letter-stock")!;
  const stamp = sections[3].querySelector<HTMLElement>(".impression")!;
  const light = sections[3].querySelector<HTMLElement>(".studio-daylight")!;
  const route = path.getTotalLength();
  const stage = sections[0].querySelector<HTMLElement>(".works-stage")!;
  const title = stage.querySelector<HTMLElement>(".works-intro")!;
  const prints = stage.querySelector<HTMLElement>(".works-track")!;
  const woods = stage.querySelector<HTMLElement>(".woodline")!;
  const floor = stage.querySelector<HTMLElement>(".forest-floor")!;
  const sun = woods.querySelector<HTMLElement>(".forest-sun")!;
  const [signature, flourish] = sections[3].querySelectorAll<SVGPathElement>(".ink-signature path");
  const quill = sections[3].querySelector<HTMLElement>(".post-quill")!;
  const length = signature.getTotalLength();
  const tail = flourish.getTotalLength();
  let width = 1, height = 1, mapWidth = 1, lunarWidth = 1;
  let narrow = false;
  let lastZoom = -1;
  let zoomEnd = 1;
  let magnification = 1;
  let approaching = false;
  let previous = -1;
  let lastInk = -1;

  function clear() {
    if (lastZoom !== -1) {
      for (const element of [title, prints, woods, floor, sun]) {
        element.style.removeProperty("translate");
        element.style.removeProperty("opacity");
        element.style.removeProperty("scale");
      }
    }
    sections[0].removeAttribute("data-approach");
    for (const node of [signature, flourish, quill, stamp, light]) node.removeAttribute("style");
    previous = lastInk = lastZoom = -1;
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
    const zoom = ease(t, 0, 1);
    woods.style.scale = String(1 + (magnification - 1) * zoom);
    woods.style.opacity = String(.78 + .22 * zoom);
    sun.style.opacity = String(.86 * ease(t, .08, .88));
    floor.style.opacity = String(ease(t, .12, 1));
  }

  function signLetter(t: number) {
    if (lastInk === t) return;
    lastInk = t;
    light.style.opacity = String(ease(t, .5, .76));
    const press = ease(t, .9, .992);
    stamp.style.opacity = String(ease(t, .9, .97));
    stamp.style.transform = `translateY(${-35 * (1 - press)}%) rotate(${12 * (1 - press)}deg) scale(${1.38 - .38 * press})`;
    const writing = ease(t, .61, .825);
    const underline = ease(t, .875, .965);
    const approach = 1 - ease(t, .47, .61);
    const lift = ease(t, .95, 1);
    const point = t < .875 ? signature.getPointAtLength(writing * length) : flourish.getPointAtLength(underline * tail);
    if (t > .825 && t < .875) {
      const move = ease(t, .825, .875);
      point.x -= move * 207;
      point.y += move * 69 - Math.sin(move * Math.PI) * 36;
    }
    signature.style.strokeDashoffset = String(1 - writing);
    flourish.style.strokeDashoffset = String(1 - underline);
    // The point of the nib sits at the transform origin, not at the centre of the feather.
    const x = (point.x - 325) / 340 * 100;
    const y = (point.y - 55) / 110 * 100;
    // The feather catches the light of the moon before the letter arrives.
    quill.style.opacity = String(ease(t, .42, .49));
    quill.style.transform = `translate3d(calc(${x * (1 - lift)}cqw - ${approach * 7}vw),calc(${y * (1 - lift)}cqh - ${approach * 51}svh),0) rotate(${-approach * 14 + Math.sin(writing * 21) * 3 * (1 - lift)}deg) scale(${1 + approach * .54})`;
  }

  // Pan the last surveyed summit to the optical centre. The small brass
  // marker and the incoming lunar disc share a centre during the dissolve.
  function map(progress: number, depart: number, arrive: number) {
    const centre = ease(depart, .04, .44);
    const enlarge = ease(depart, .21, .68);
    const far = 1 - centre;
    const scale = .94 + progress * .06 + enlarge * 1.35;
    const opening = narrow ? 1 - ease(progress, 0, .12) : 0;
    const x = far * width * (narrow ? .35 - .13 * opening : .324) - centre * mapWidth * scale * 51 / 640;
    const y = far * (height * ((progress - .5) * .24 - (narrow ? .1 : 0)) - opening * mapWidth * .45)
      + centre * mapWidth * scale * 225 / 640;
    terrain.style.transform = `translate3d(${x}px,${y}px,0) rotate(${far * (progress - .5) * 16}deg) scale(${scale})`;
    terrain.style.opacity = String(arrive * (1 - ease(depart, .43, .65)) *
      (narrow ? .34 + .66 * centre + .46 * opening : .91));
    const point = path.getPointAtLength(route * progress);
    mark.style.transform = `translate3d(${point.x * 2}%,${point.y * 2}%,0) rotate(${progress * 90}deg)`;
  }

  function sky(arrive: number, progress: number, depart: number) {
    const settle = ease(arrive, .59, .95) * (1 - ease(depart, .035, .31));
    const rise = ease(arrive, .42, .69);
    const full = ease(depart, .15, .35);
    const expand = ease(depart, .27, .495);
    const reading = narrow ? ease(progress, 0, .14) : 0;
    const x = width * (narrow ? .37 + reading * .105 : -.287) * settle;
    const y = height * (narrow ? -.31 : .216) * settle;
    const size = .09 + rise * (1.34 - settle * (narrow ? .65 : .48));
    const sunlight = ease(depart, .334, .49);
    orbit.style.opacity = String(ease(arrive, .4, .49) * (1 - ease(depart, .46, .49))
      * (narrow ? 1 - settle * (.16 + .59 * reading) : 1));
    orbit.style.transform = `translate3d(${x}px,${y}px,0) scale(${size})`;
    rings.style.transform = `rotate(${-65 + rise * 58 + progress * 94 + full * 86}deg) scale(${1 + expand * 2})`;
    rings.style.opacity = String(.84 * (1 - ease(depart, .275, .436)));
    shade.style.transform = `translate3d(${(21 + progress * 54 + full * 41) * rise}%, ${-16 * rise}%, 0)`;
    moon.style.transform = `scale(${1 + expand * .68 * Math.hypot(width, height) / lunarWidth})`;
    stars.style.opacity = String(ease(arrive, .27, .64) * (1 - ease(depart, .22, .46)));
    stock.style.opacity = String(sunlight);
  }

  return {
    clear,
    measure(w: number, h: number) {
      const travel = sections[0].querySelector<HTMLElement>(".forest-run")!.offsetHeight;
      width = w;
      height = h;
      narrow = width <= 960 || height >= width;
      mapWidth = terrain.offsetWidth;
      lunarWidth = Math.max(1, orbit.offsetWidth);
      previous = lastZoom = -1;
      magnification = Math.max(1, height * .84 / Math.max(1, woods.offsetHeight));
      zoomEnd = travel ? travel / (travel + height) : 1;
    },
    paint(y: number, offsets: number[], ends: number[], dt: number) {
      // Only ease the artwork. Content, links and touch inertia stay native.
      const target = Math.max(ends[0], Math.min(y, offsets[3]));
      const delta = target - previous;
      const snap = previous < 0 || Math.abs(delta) > height * .75 || Math.abs(delta) < .45;
      const pos = snap ? target : previous + delta * (1 - Math.exp(-dt / 74));
      const last = previous;
      previous = pos;
      const travel = (i: number) => clamp((pos - ends[i]) / Math.max(1, offsets[i + 1] - ends[i]));
      const read = (i: number) => clamp((pos - offsets[i]) / Math.max(1, ends[i] - offsets[i]));
      const trees = travel(0), ascent = travel(1), letter = travel(2);
      const inForest = y > ends[0] && y < offsets[1];
      if (inForest !== approaching) {
        approaching = inForest;
        sections[0].toggleAttribute("data-approach", approaching);
      }
      if (last !== pos) {
        if (zoomEnd < 1) forest(trees);
        // Stop updating the SVG once the summit has dissolved. A jump via
        // navigation still sets both endpoints in a single frame.
        if (last < offsets[2] || pos <= offsets[2]) {
          map(read(1), ascent, ease(pos, offsets[1] - height * .85, offsets[1]));
          night.style.opacity = String(ease(ascent, .24, .64));
        }
        if (last < 0 || last > ends[1] || pos >= ends[1]) sky(ascent, read(2), letter);
        signLetter(letter);
      }
      const moving = !snap;
      if (pos < offsets[1] && zoomEnd < 1) {
        return {
          moving, chapter: trees >= zoomEnd ? 1 : 0,
          top: ease(trees, zoomEnd * .86, .97),
          bottom: ease(trees / zoomEnd, .12, 1),
        };
      }
      const palette = 1 + ease(ascent, .24, .64) + ease(letter, .335, .49);
      return { moving, chapter: Math.round(palette), top: palette, bottom: palette };
    },
  };
}
