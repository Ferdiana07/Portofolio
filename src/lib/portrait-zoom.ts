import { eyeReveal, eyeScale, portraitSlice } from "./scene-transition";

type Eye = {
  x: number;
  y: number;
  dx: number;
  dy: number;
  width: number;
  height: number;
  mobile: boolean;
  left: number;
  top: number;
  bounds: Pick<DOMRect, "left" | "top" | "width" | "height">;
  art: DOMRect;
};

// Both ends of the journey use the same bounded crop, pivot and edge mask.
export function drawCloseup(
  context: CanvasRenderingContext2D, painting: HTMLImageElement, eye: Eye,
  mix: number, reveal: ReturnType<typeof eyeReveal>,
) {
  const closeup = context.canvas;
  const { x, y, dx, dy, width, height, left, top, art } = eye;
  const scale = eyeScale(mix);
  const tx = dx * reveal.center;
  const ty = dy * reveal.center;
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
    if (!eye.mobile && bounds.left > 0) {
      const side = context.createLinearGradient(l, 0, l + w * .27, 0);
      side.addColorStop(0, fade);
      side.addColorStop(1, "black");
      context.fillStyle = side;
      context.fillRect(0, 0, width, height);
    }
  }
  context.restore();
}

// The final chapter runs the opening camera backwards after the lunar zoom.
// All coordinates are local to the sticky hero, not the scrolling document.
export function contactCamera(section: HTMLElement) {
  const hero = section.querySelector<HTMLElement>(".contact-hero")!;
  const studio = hero.querySelector<HTMLElement>(".hero-studio")!;
  const copy = hero.querySelector<HTMLElement>(".portrait-hero-content")!;
  const tunnel = hero.querySelector<HTMLElement>(".eye-tunnel")!;
  const canvas = hero.querySelector<HTMLCanvasElement>(".portrait-closeup")!;
  const painting = studio.querySelector<HTMLImageElement>(".portrait-paint > img")!;
  const portrait = studio.querySelector<HTMLElement>(".hero-portrait")!;
  const pupil = studio.querySelector<SVGEllipseElement>(".portrait-gaze ellipse")!;
  const context = canvas.getContext("2d");
  let eye: Eye;
  let last = -1;
  let prepared = false;
  let pending: number | undefined;

  // Cache the full painting, including its feathered edges, in source pixels.
  // From the pupil to the jacket only the compositor moves this one bitmap.
  function prepare() {
    if (prepared || !context || !painting.naturalWidth) return;
    const { art, bounds, left, top } = eye;
    canvas.width = painting.naturalWidth;
    canvas.height = painting.naturalHeight;
    canvas.style.width = art.width + "px";
    canvas.style.height = art.height + "px";
    drawCloseup(context, painting, {
      ...eye, width: art.width, height: art.height, left: 0, top: 0,
      bounds: { ...bounds, left: bounds.left - left, top: bounds.top - top },
    }, 0, eyeReveal(0));
    prepared = true;
  }

  return {
    measure() {
      const frame = hero.getBoundingClientRect();
      const { width, height } = frame;
      const art = painting.getBoundingClientRect();
      const rect = portrait.getBoundingClientRect();
      const left = art.left - frame.left, top = art.top - frame.top;
      const x = left + art.width * pupil.cx.baseVal.value / Number(painting.getAttribute("width"));
      const y = top + art.height * pupil.cy.baseVal.value / Number(painting.getAttribute("height"));
      eye = {
        x, y, dx: width / 2 - x, dy: height / 2 - y, width, height, art, left, top,
        mobile: matchMedia("(max-width: 700px)").matches,
        bounds: { left: rect.left - frame.left, top: rect.top - frame.top, width: rect.width, height: rect.height },
      };
      prepared = false;
      last = -1;
    },
    warm() {
      // The contact image is already on the page. Draw its masked copy
      // during an idle slot while the visitor reads the certificates.
      if (prepared || pending !== undefined || !window.requestIdleCallback) return;
      pending = window.requestIdleCallback(() => {
        pending = undefined;
        prepare();
      });
    },
    clear() {
      if (pending !== undefined) window.cancelIdleCallback(pending);
      pending = undefined;
      for (const element of [hero, studio, portrait, copy, tunnel, canvas]) element.removeAttribute("style");
      hero.removeAttribute("data-zooming");
      hero.removeAttribute("data-closeup");
      hero.removeAttribute("data-tunnel");
      prepared = false;
      last = -1;
    },
    paint(progress: number) {
      // Cache while the moon is still small. The return camera stays still
      // until just before the first tunnel ring is visible, in either direction.
      if (!prepared && progress > 0 && progress < 1) prepare();
      progress = Math.max(.36, progress);
      if (last === progress) return;
      last = progress;
      const travel = (1 - progress) * .76;
      const finish = Math.min(1, travel / .115);
      const mix = travel * finish * (2 - finish);
      const reveal = eyeReveal(mix);
      const zooming = mix > .001;
      hero.toggleAttribute("data-zooming", zooming);
      hero.toggleAttribute("data-tunnel", progress > .36 && progress < .73);
      hero.toggleAttribute("data-closeup", progress > .53 && zooming);
      copy.style.pointerEvents = reveal.copy < .5 ? "none" : "";
      copy.style.opacity = String(reveal.copy);
      copy.style.translate = `0 ${(1 - reveal.copy) * 22}px`;
      tunnel.style.opacity = String(reveal.tunnel);
      if (reveal.tunnel) tunnel.style.transform = `scale(${.18 * Math.pow(16, reveal.depth)})`;

      // Leave the masked, multi-layer studio at its native size. Bring the
      // canvas to a stop before revealing the live eyes at the same position.
      const backlight = Math.min(1, Math.max(0, (.125 - mix) / .092));
      const live = Math.min(1, Math.max(0, (.033 - mix) / .013));
      studio.style.opacity = String(prepared ? backlight : reveal.portrait);
      portrait.style.opacity = String(prepared ? live : 1);
      canvas.style.opacity = String(prepared ? reveal.portrait * Math.min(1, mix / .02) : 0);
      if (!prepared || !reveal.portrait || !mix) {
        canvas.style.removeProperty("transform");
        return;
      }
      // Cubic handoff: zero velocity at rest, matching the eye camera at .115.
      const t = Math.max(0, (mix - .033) / .082);
      const zoom = t >= 1 ? mix : t * t * (.115 * (3 - 2 * t) + .082 * (t - 1));
      const scale = eyeScale(zoom);
      const center = eyeReveal(zoom).center;
      const tx = eye.dx * center;
      const ty = eye.dy * center;
      const x = (eye.left - eye.x) * scale + eye.x + tx;
      const y = (eye.top - eye.y) * scale + eye.y + ty;
      canvas.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
    },
  };
}
