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
    if (bounds.left > 0) {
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
  const pupil = studio.querySelector<SVGEllipseElement>(".portrait-gaze ellipse")!;
  const context = canvas.getContext("2d");
  let eye: Eye;
  let last = -1;

  return {
    measure() {
      studio.style.removeProperty("transform");
      const frame = canvas.getBoundingClientRect();
      const { width, height } = frame;
      const art = painting.getBoundingClientRect();
      const rect = studio.querySelector(".hero-portrait")!.getBoundingClientRect();
      const left = art.left - frame.left, top = art.top - frame.top;
      const x = left + art.width * pupil.cx.baseVal.value / Number(painting.getAttribute("width"));
      const y = top + art.height * pupil.cy.baseVal.value / Number(painting.getAttribute("height"));
      eye = {
        x, y, dx: width / 2 - x, dy: height / 2 - y, width, height, art, left, top,
        mobile: matchMedia("(max-width: 700px)").matches,
        bounds: { left: rect.left - frame.left, top: rect.top - frame.top, width: rect.width, height: rect.height },
      };
      last = -1;
    },
    clear() {
      for (const element of [hero, studio, copy, tunnel, canvas]) element.removeAttribute("style");
      hero.removeAttribute("data-zooming");
      last = -1;
    },
    paint(progress: number) {
      if (last === progress) return;
      last = progress;
      const travel = (1 - progress) * .76;
      const finish = Math.min(1, travel / .115);
      const mix = travel * finish * (2 - finish);
      const reveal = eyeReveal(mix);
      hero.toggleAttribute("data-zooming", mix > .001);
      copy.style.pointerEvents = reveal.copy < .5 ? "none" : "";
      copy.style.opacity = String(reveal.copy);
      copy.style.translate = `0 ${(1 - reveal.copy) * 22}px`;
      tunnel.style.opacity = String(reveal.tunnel);
      tunnel.style.transform = `scale(${.18 * Math.pow(16, reveal.depth)})`;

      // Match the live layer to the canvas until the last pixel of zoom,
      // so the eyes never double during the crossfade.
      const live = Math.max(0, 1 - mix / .065);
      if (live > 0 && live < 1) {
        studio.style.transformOrigin = `${eye.x}px ${eye.y}px`;
        studio.style.transform = `translate3d(${eye.dx * reveal.center}px,${eye.dy * reveal.center}px,0) scale(${eyeScale(mix)})`;
      } else {
        studio.style.removeProperty("transform");
      }
      studio.style.opacity = String(Math.min(1, live * 2));
      canvas.style.opacity = String(reveal.portrait * Math.min(1, 2 - live * 2));
      if (!context || !painting.naturalWidth || !reveal.portrait || live === 1) return;
      const ratio = Math.min(devicePixelRatio, 1920 / Math.max(eye.width, eye.height));
      const w = Math.round(eye.width * ratio), h = Math.round(eye.height * ratio);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      drawCloseup(context, painting, eye, mix, reveal);
    },
  };
}
