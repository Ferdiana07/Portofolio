const clamp = (n: number) => Math.max(0, Math.min(n, 1));

function ease(t: number, from: number, to: number) {
  const x = clamp((t - from) / (to - from));
  return x * x * (3 - 2 * x);
}

// Both canvases are pinned to the same viewport across the intervening margin.
// Their coordinates depend on actual scroll position, even while the paint
// and the instrument ease towards it. No timeouts or wheel locks.
export function createPassages(pane: HTMLElement, sections: HTMLElement[]) {
  const layers = [...pane.parentElement!.querySelectorAll<HTMLElement>(".passages > div")];
  const brushes = [...layers[0].querySelectorAll("i")];
  const journal = sections[1];
  const header = journal.querySelector("header")!;
  const compass = header.querySelector<HTMLElement>(".compass")!;
  const backdrop = [...journal.querySelectorAll<HTMLElement>(".window-light, .trail-line, .journal-shade, header h2, header p")];
  const survey = header.querySelector<SVGElement>(".survey")!;
  const night = layers[1].querySelector<HTMLElement>(".night-ground")!;
  const sky = layers[1].querySelector<HTMLElement>(".sky-window")!;
  const bezel = sky.querySelector<HTMLElement>(".brass-limb")!;
  const rings = sky.querySelector<HTMLElement>(".armillary")!;
  const moon = layers[1].querySelector<HTMLElement>(".lunar-disk")!;
  const destination = sections[2].querySelector<HTMLElement>(".study-sky .lunar-disk")!;
  const fold = layers[2].querySelector<HTMLElement>("div")!;
  const [signature, flourish] = sections[3].querySelectorAll<SVGPathElement>(".ink-signature path");
  const quill = sections[3].querySelector<HTMLElement>(".post-quill")!;
  const length = signature.getTotalLength();
  const tail = flourish.getTotalLength();
  let targetX = 0, targetY = 0, targetScale = 1;
  let aspect = 1;
  let originX = 0, originY = 0, originScale = 1, pin = 0;
  let skySize = 0;
  let active = -1;
  let position = 0;

  // Apply composited properties only to moving elements. Animated, inherited
  // variables on a section would invalidate every text node and SVG tick.
  const arrivals = [
    [...journal.querySelectorAll<HTMLElement>(":scope > header, .trail-line")],
    [...sections[2].querySelectorAll<HTMLElement>(":scope > :not(.observatory)")],
    [...sections[3].querySelectorAll<HTMLElement>(":scope > :not(.studio-daylight)")],
  ];
  function arrive(index: number, amount: number, rise: number) {
    for (const element of arrivals[index]) {
      element.style.translate = `0 ${rise}svh`;
      if (index !== 0) element.style.opacity = String(amount);
    }
  }

  function clear() {
    if (active < 0) return;
    layers[active].hidden = true;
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

  function oil(t: number, next: HTMLElement) {
    next.style.opacity = String(ease(t, .41, .54));
    const landing = ease(t, .56, 1);
    arrive(0, 1, (1 - landing) * 12);
    brushes.forEach((brush, i) => {
      const delay = i * .032;
      const x = -112 * (1 - ease(t, delay, delay + .26)) + 112 * ease(t, .52 + delay, .80 + delay);
      brush.style.transform = `translate3d(${x}%,0,0) scaleY(${i % 2 ? -1 : 1})`;
    });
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
    survey.style.opacity = String(.21 * ink);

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

  const draw = [oil, eclipse, paper];
  return {
    clear,
    measure(width: number, height: number) {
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
        if (active === 1) pinJournal();
        layers[index].hidden = false;
        position = target < .16 ? 0 : target > .84 ? 1 : target;
      }
      position += (target - position) * (1 - Math.exp(-dt / 88));
      if (Math.abs(target - position) < .0005) position = target;
      const from = sections[index];
      const to = sections[index + 1];
      from.style.transform = `translate3d(0,${y - start}px,0)`;
      to.style.transform = `translate3d(0,${y - end}px,0)`;
      from.style.pointerEvents = position > .12 ? "none" : "";
      to.style.pointerEvents = position < .84 ? "none" : "";
      draw[index](position, to);
      return {
        moving: position !== target,
        chapter: index + (position >= .5 ? 1 : 0),
        light: 1 - ease(position, .02, .22) * (1 - ease(position, .8, .98)),
      };
    },
  };
}
