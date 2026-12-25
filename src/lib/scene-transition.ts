export const transitionKinds = ["iris", "curtain", "arch", "fold", "aperture", "sweep"] as const;

/** A pose depends only on position, never on the last scroll direction. */
export function sceneTransition(position: number, count: number) {
  const bounded = Math.max(0, Math.min(count - 1, position));
  const rounded = Math.round(bounded);
  const progress = Math.abs(bounded - rounded) < .00001 ? rounded : bounded;
  const from = Math.floor(progress);
  const to = Math.min(from + 1, count - 1);
  const mix = progress - from;
  const kind = transitionKinds[from % transitionKinds.length];
  const remaining = 1 - mix;
  const alternate = from % 2 === 0 ? 1 : -1;
  let clip = "none";
  let transform = "none";
  let baseTransform = "none";
  let origin = "50% 50%";
  if (kind === "iris") {
    // The portrait canvas and individual text layers own this transition.
    return { progress, from, to, mix, kind, clip, transform, baseTransform, origin };
  }
  if (kind === "curtain") {
    const lead = Math.min(100, mix * 110);
    const trail = Math.min(100, mix * 102);
    clip = alternate > 0
      ? `polygon(0 0,${lead.toFixed(4)}% 0,${trail.toFixed(4)}% 100%,0 100%)`
      : `polygon(${(100 - lead).toFixed(4)}% 0,100% 0,100% 100%,${(100 - trail).toFixed(4)}% 100%)`;
    transform = `translate3d(${(alternate * remaining * 2.2).toFixed(4)}%,0,0) scale(${(.986 + mix * .014).toFixed(5)})`;
    baseTransform = `translate3d(${(-alternate * mix * .7).toFixed(4)}%,0,0) scale(${(1 - mix * .009).toFixed(5)})`;
    origin = alternate > 0 ? "0% 50%" : "100% 50%";
  } else if (kind === "arch") {
    const radius = remaining * 46;
    clip = alternate > 0
      ? `inset(${(remaining * 100).toFixed(4)}% 0 0 0 round ${radius.toFixed(4)}% ${radius.toFixed(4)}% 0 0)`
      : `inset(0 0 ${(remaining * 100).toFixed(4)}% 0 round 0 0 ${radius.toFixed(4)}% ${radius.toFixed(4)}%)`;
    transform = `translate3d(0,${(alternate * remaining * 2.7).toFixed(4)}%,0) scale(${(.984 + mix * .016).toFixed(5)})`;
    baseTransform = `translate3d(0,${(-alternate * mix * .72).toFixed(4)}%,0) scale(${(1 - mix * .01).toFixed(5)})`;
    origin = alternate > 0 ? "50% 100%" : "50% 0%";
  } else if (kind === "fold") {
    const edge = mix * 100;
    const tip = Math.min(100, edge + Math.sin(Math.PI * mix) * 11);
    clip = alternate > 0
      ? `polygon(0 0,${edge.toFixed(4)}% 0,${tip.toFixed(4)}% 50%,${edge.toFixed(4)}% 100%,0 100%)`
      : `polygon(${(100 - edge).toFixed(4)}% 0,100% 0,100% 100%,${(100 - edge).toFixed(4)}% 100%,${(100 - tip).toFixed(4)}% 50%)`;
    transform = `translate3d(${(alternate * remaining * 1.7).toFixed(4)}%,0,0) scale(${(.989 + mix * .011).toFixed(5)}) rotateY(${(alternate * remaining * .7).toFixed(4)}deg)`;
    baseTransform = `translate3d(${(-alternate * mix * .55).toFixed(4)}%,0,0) scale(${(1 - mix * .008).toFixed(5)})`;
    origin = alternate > 0 ? "0% 50%" : "100% 50%";
  } else if (kind === "aperture") {
    const inset = remaining * 50;
    const radius = 12 + remaining * 24;
    clip = `inset(${inset.toFixed(4)}% ${inset.toFixed(4)}% round ${radius.toFixed(4)}px)`;
    transform = `scale(${(.95 + mix * .05).toFixed(5)}) rotate(${(alternate * remaining * .16).toFixed(4)}deg)`;
    baseTransform = `scale(${(1 - mix * .016).toFixed(5)})`;
    origin = `${alternate > 0 ? 47 : 53}% 50%`;
  } else {
    const edge = Math.min(100, mix * 108);
    const wave = Math.sin(Math.PI * mix) * 8;
    if (alternate > 0) {
      const side = 100 - edge;
      const center = Math.max(0, side - wave);
      clip = `polygon(0 ${side.toFixed(4)}%,50% ${center.toFixed(4)}%,100% ${side.toFixed(4)}%,100% 100%,0 100%)`;
    } else {
      const center = Math.min(100, edge + wave);
      clip = `polygon(0 0,100% 0,100% ${edge.toFixed(4)}%,50% ${center.toFixed(4)}%,0 ${edge.toFixed(4)}%)`;
    }
    transform = `translate3d(0,${(alternate * remaining * 2.4).toFixed(4)}%,0) scale(${(.987 + mix * .013).toFixed(5)})`;
    baseTransform = `translate3d(0,${(-alternate * mix * .65).toFixed(4)}%,0) scale(${(1 - mix * .009).toFixed(5)})`;
    origin = alternate > 0 ? "50% 100%" : "50% 0%";
  }
  return { progress, from, to, mix, kind, clip, transform, baseTransform: mix ? baseTransform : "none", origin };
}

function ramp(value: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return t * t * (3 - 2 * t);
}

// Clip in screen space first. On phones only part of the canvas contains
// the portrait, so stretching a clipped source to the full canvas distorts it.
export function portraitSlice(origin: number, size: number, viewport: number, pixels: number) {
  const start = Math.max(0, origin);
  const end = Math.min(viewport, origin + size);
  const source = Math.max(0, (start - origin) / size * pixels);
  const sourceEnd = Math.min(pixels, (end - origin) / size * pixels);
  return { start, length: end - start, source, sourceLength: sourceEnd - source };
}

export function eyeScale(mix: number) {
  const zoom = Math.min(1, mix / .278);
  return Math.pow(60, zoom * (.29 + .71 * zoom));
}

export function eyeReveal(mix: number, wrapped = false) {
  const title = ramp(mix, .38, .655);
  // On narrow screens the pen waits for the second line ("Caesar").
  const penStart = wrapped ? .41 : .09;
  return {
    center: ramp(mix, 0, .187),
    copy: 1 - ramp(mix, .009, .07),
    closeup: ramp(mix, .039, .113),
    portrait: 1 - ramp(mix, .19, .278),
    tunnel: ramp(mix, .226, .305) * (1 - ramp(mix, .348, .461)),
    depth: ramp(mix, .217, .47),
    canvas: ramp(mix, .322, .444),
    sky: ramp(mix, .348, .965),
    title,
    stroke: Math.max(0, (title - penStart) / (1 - penStart)),
    lift: ramp(mix, .69, .795),
    details: ramp(mix, .702, .84),
    topics: ramp(mix, .86, .97),
    story: ramp(mix, .935, 1),
  };
}

// Blend the controls as the tunnel turns blue, even if the user pauses there.
export function chapterBlend(from: number, mix: number) {
  return from === 0 ? ramp(mix, .19, .49) : ramp(mix, .05, .95);
}

export const eyeTravel = 4000;

// Integrate distance, not gesture count. Limit unusually large wheel events.
export function eyeTarget(position: number, delta: number, travel: number) {
  const step = Math.max(-.18, Math.min(.18, delta / travel));
  // Fractional touch coordinates can leave the camera at a visually complete
  // endpoint while the live portrait and links are still disabled.
  const next = position + step;
  if (next < .00001) return 0;
  if (next > .99999) return 1;
  return next;
}
