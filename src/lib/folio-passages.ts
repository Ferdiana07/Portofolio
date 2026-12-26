const clamp = (n: number) => Math.max(0, Math.min(n, 1));

function ease(t: number, from: number, to: number) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

export function createPassages(pane: HTMLElement, sections: HTMLElement[]) {
  const layers = [...pane.parentElement!.querySelectorAll<HTMLElement>(".passages > div")];
  const stage = sections[0].querySelector<HTMLElement>(".works-stage")!;
  const title = stage.querySelector<HTMLElement>(".works-intro")!;
  const prints = stage.querySelector<HTMLElement>(".works-track")!;
  const woods = stage.querySelector<HTMLElement>(".woodline")!;
  const floor = stage.querySelector<HTMLElement>(".forest-floor")!;
  const sun = woods.querySelector<HTMLElement>(".forest-sun")!;
  const journal = sections[1];
  const header = journal.querySelector("header")!;
  const compass = header.querySelector<HTMLElement>(".compass")!;
  const backdrop = [...journal.querySelectorAll<HTMLElement>(".window-light, .trail-line, .journal-shade, header h2, header p")];
  const survey = header.querySelector<SVGElement>(".survey")!;
  const night = layers[0].querySelector<HTMLElement>(".night-ground")!;
  const sky = layers[0].querySelector<HTMLElement>(".sky-window")!;
  const bezel = sky.querySelector<HTMLElement>(".brass-limb")!;
  const rings = sky.querySelector<HTMLElement>(".armillary")!;
  const moon = layers[0].querySelector<HTMLElement>(".lunar-disk")!;
  const destination = sections[2].querySelector<HTMLElement>(".study-sky .lunar-disk")!;
  const fold = layers[1].querySelector<HTMLElement>("div")!;
  const [signature, flourish] = sections[3].querySelectorAll<SVGPathElement>(".ink-signature path");
  const quill = sections[3].querySelector<HTMLElement>(".post-quill")!;
  const length = signature.getTotalLength();
  const tail = flourish.getTotalLength();
  let targetX = 0, targetY = 0, targetScale = 1;
  let aspect = 1;
  let originX = 0, originY = 0, originScale = 1, pin = 0;
  let skySize = 0;
  let active = -1;
  let lastZoom = -1;
  let zoomEnd = 1;
  let magnification = 1;
  let forestParked = false;
  let position = 0;

  // Apply composited properties only to moving elements. Animated, inherited
  // variables on a section would invalidate every text node and SVG tick.
  const arrivals = [
    [],
    [...sections[2].querySelectorAll<HTMLElement>(":scope > :not(.observatory)")],
    [...sections[3].querySelectorAll<HTMLElement>(":scope > :not(.studio-daylight)")],
  ];
  function arrive(index: number, amount: number, rise: number) {
    for (const element of arrivals[index]) {
      element.style.translate = `0 ${rise}svh`;
      element.style.opacity = String(amount);
    }
  }

  function clear(parkForest = false) {
    // Keep the last forest frame ready just above the journal. Touch scroll
    // can reveal its bottom edge before the next animation frame runs.
    if (parkForest && !forestParked) forest(1);
    if (!parkForest && (forestParked || active === 0)) {
      lastZoom = -1;
      for (const element of [title, prints, woods, floor, sun]) {
        element.style.removeProperty("translate");
        element.style.removeProperty("opacity");
        element.style.removeProperty("scale");
      }
    }
    forestParked = parkForest;
    if (active < 0) return;
    if (active === 0) sections[0].removeAttribute("data-approach");
    else layers[active - 1].hidden = true;
    for (const section of [sections[active], sections[active + 1]]) {
      for (const name of ["transform", "clip-path", "opacity", "pointer-events", "visibility"]) {
        section.style.removeProperty(name);
      }
    }
    for (const element of arrivals[active]) {
      element.style.removeProperty("translate");
      element.style.removeProperty("opacity");
    }
    if (active === 1) {
      destination.style.removeProperty("opacity");
      for (const element of backdrop) element.style.removeProperty("opacity");
      survey.style.removeProperty("opacity");
      header.style.removeProperty("position");
      header.style.removeProperty("top");
      compass.style.removeProperty("transform");
      compass.style.removeProperty("opacity");
    }
    if (active === 2) {
      signature.style.removeProperty("stroke-dashoffset");
      flourish.style.removeProperty("stroke-dashoffset");
      quill.style.removeProperty("transform");
    }
    active = -1;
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

  function eclipse(t: number, next: HTMLElement) {
    // Freeze sticky at its last journal position while the real dial lifts out.
    const travel = ease(t, 0, .34);
    const open = ease(t, .29, .48);
    const approach = ease(t, 0, .58);
    const pass = ease(t, .52, .96);
    const scale = originScale + (1 - originScale) * approach + 2.6 * pass ** 2;
    const dx = originX * travel;
    const dy = originY * travel - Math.sin(travel * Math.PI) * skySize * .045;
    compass.style.transform = `translate3d(${dx}px,${dy}px,0) scale(${Math.min(scale, 1) / originScale})`;
    compass.style.opacity = String(1 - ease(t, .40, .48));
    const ink = 1 - ease(t, .01, .28);
    for (const element of backdrop) element.style.opacity = String(ink);
    survey.style.opacity = String(.15 * ink);

    // Both brass rims share the same centre and diameter through the handoff.
    sky.style.transform = `translate(-50%, -50%) translate3d(${dx - originX}px,${dy - originY}px,0) scale(${scale})`;
    sky.style.opacity = String(open * (1 - ease(t, .7, .92)));
    night.style.opacity = String(ease(t, .38, .56) * (1 - ease(t, .64, .90)));
    // At full darkness the two canvases can swap without clipping or
    // blending multiple screenfuls of the certificate list on every frame.
    journal.style.visibility = t >= .60 ? "hidden" : "";
    next.style.visibility = t < .60 ? "hidden" : "";
    const spin = ease(t, .25, .97);
    bezel.style.transform = `rotate(${spin * 142}deg)`;
    rings.style.transform = `rotateZ(${spin * 122}deg) rotateY(${30 + spin * 239}deg)`;
    const retreat = ease(t, .63, .975);
    const lunarScale = (approach + .35 * pass) * (1 - retreat) + targetScale * retreat;
    moon.style.transform = `translate3d(${targetX * retreat}px,${targetY * retreat}px,0) scale(${lunarScale}) rotate(${(1 - spin) * 58}deg)`;
    moon.style.opacity = String(ease(t, .41, .56) * (1 - ease(t, .975, 1)));
    destination.style.opacity = String(ease(t, .96, .982));
    const landing = ease(t, .69, .965);
    arrive(1, landing, (1 - landing) * 12);
  }

  function paper(t: number, next: HTMLElement) {
    const turn = ease(t, .02, .76);
    const edge = 116 - 145 * turn;
    const skew = 13 * Math.sin(Math.PI * turn);
    next.style.clipPath = `polygon(${edge + skew}% 0,100% 0,100% 100%,${edge - skew}% 100%)`;
    fold.style.transform = `translate3d(${edge}vw,-50%,0) rotate(${Math.atan(skew * aspect / 50)}rad)`;
    fold.style.opacity = String(ease(t, .05, .17) * (1 - ease(t, .59, .73)));
    arrive(2, ease(t, .45, .87), (1 - ease(t, .45, .91)) * 8);
    const writing = ease(t, .53, .78);
    const underline = ease(t, .84, .95);
    const approach = 1 - ease(t, .25, .53);
    const lift = ease(t, .95, 1);
    const point = t < .84 ? signature.getPointAtLength(writing * length) : flourish.getPointAtLength(underline * tail);
    if (t > .78 && t < .84) {
      const move = ease(t, .78, .84);
      point.x -= move * 207;
      point.y += move * 69 - Math.sin(move * Math.PI) * 36;
    }
    signature.style.strokeDashoffset = String(1 - writing);
    flourish.style.strokeDashoffset = String(1 - underline);
    // The point of the nib sits at the transform origin, not at the centre of the feather.
    const x = (point.x - 325) / 340 * 100;
    const y = (point.y - 55) / 110 * 100;
    quill.style.transform = `translate3d(calc(${x * (1 - lift)}cqw + ${approach * 33}vw),calc(${y * (1 - lift)}cqh - ${approach * 26}svh),0) rotate(${approach * 63 + Math.sin(writing * 21) * 3 * (1 - lift)}deg) scale(${1 + approach * 1.6})`;
  }

  function pinJournal() {
    header.style.position = "relative";
    header.style.top = pin + "px";
  }

  const draw = [forest, eclipse, paper];
  return {
    clear,
    measure(width: number, height: number) {
      const travel = sections[0].querySelector<HTMLElement>(".forest-run")!.offsetHeight;
      lastZoom = -1;
      magnification = Math.max(1, height * .84 / Math.max(1, woods.offsetHeight));
      zoomEnd = travel ? travel / (travel + height) : 1;
      aspect = width / height;
      // Read geometry only on resize, never in the scroll loop. A sticky
      // heading can already be clamped by the bottom padding on short screens.
      header.style.removeProperty("position");
      header.style.removeProperty("top");
      const padding = getComputedStyle(journal);
      const top = Math.min(parseFloat(getComputedStyle(header).top),
        height - parseFloat(padding.paddingBottom) - header.offsetHeight);
      pin = journal.offsetHeight - height + top - parseFloat(padding.paddingTop);
      if (active === 1) pinJournal();
      skySize = .75 * Math.min(width, height);
      originScale = compass.offsetWidth / skySize;
      originX = width / 2 - header.offsetLeft - compass.offsetLeft - compass.offsetWidth / 2;
      originY = height / 2 - top - compass.offsetTop - compass.offsetHeight / 2;
      targetScale = destination.offsetWidth / (.315 * Math.min(width, height));
      // Offset coordinates ignore the temporary translation of the incoming page.
      targetX = -width / 2;
      targetY = -height / 2;
      for (let node: HTMLElement | null = destination; node && node !== sections[2]; node = node.offsetParent as HTMLElement | null) {
        targetX += node.offsetLeft;
        targetY += node.offsetTop;
      }
    },
    paint(index: number, y: number, start: number, end: number, dt: number) {
      const target = clamp((y - start) / (end - start));
      if (active !== index) {
        clear();
        active = index;
        // Keep the forest composited until it actually leaves the viewport,
        // even when navigation has already switched to the journal.
        if (active === 0) sections[0].toggleAttribute("data-approach", true);
        if (active === 1) pinJournal();
        if (index > 0) layers[index - 1].hidden = false;
        position = target < .16 ? 0 : target > .84 ? 1 : target;
      }
      position += (target - position) * (1 - Math.exp(-dt / 88));
      if (Math.abs(target - position) < .0005) position = target;
      const from = sections[index];
      const to = sections[index + 1];
      // The forest uses native sticky positioning. Only the two instrument
      // passages need to hold both canvases still across a scroll gap.
      if (index !== 0) {
        from.style.transform = `translate3d(0,${y - start}px,0)`;
        to.style.transform = `translate3d(0,${y - end}px,0)`;
      }
      from.style.pointerEvents = position > .12 ? "none" : "";
      to.style.pointerEvents = position < .84 ? "none" : "";
      draw[index](position, to);
      // Use the same damped position as the trees, including on reverse scroll.
      // The lower edge darkens during the zoom, the top as the journal rises.
      const chapter = index + (position >= (index === 0 ? zoomEnd : .5) ? 1 : 0);
      return {
        moving: position !== target,
        top: index === 0 ? ease(position, zoomEnd * .86, .97) : chapter,
        bottom: index === 0 ? ease(position / zoomEnd, .12, 1) : chapter,
        chapter,
        light: index === 0 ? 1 : 1 - ease(position, .02, .22) * (1 - ease(position, .8, .98)),
      };
    },
  };
}
