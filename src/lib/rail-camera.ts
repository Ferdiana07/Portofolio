import { railPose } from "./scene-transition";

// Pixel coordinates inside the second pane of the 1536 × 1024 painting.
// The safe rectangle excludes the sloping wooden transom and brass trim.
const pane = { x: 388, y: 458, width: 188, height: 218 };

export function railCamera(root: HTMLElement) {
  const print = root.querySelector<HTMLElement>(".rail-mount .rail-print")!;
  const gallery = print.closest<HTMLElement>(".journey-panel")!;
  const shot = root.querySelector<HTMLElement>(".rail-shot")!;
  const carriage = root.querySelector<HTMLElement>(".carriage")!;
  const interior = carriage.closest<HTMLElement>(".journey-panel")!;
  const cabin = root.querySelector<HTMLElement>(".rail-cabin")!;
  let cabinCenter = 0, cabinScale = 1;
  let rect: DOMRect | undefined;

  function paint(progress: number) {
    if (!progress) {
      if (rect || !shot.hidden) {
        shot.hidden = true;
        interior.style.removeProperty("mask-image");
        cabin.style.removeProperty("transform");
        carriage.style.removeProperty("--notes");
        rect = undefined;
      }
      return "none";
    }
    if (!rect) {
      gallery.style.transform = "none";
      rect = print.getBoundingClientRect();
      // Centre the incoming view on the actual window, including its mobile margin.
      cabinCenter = cabin.offsetTop + cabin.offsetHeight * .453;
      cabinScale = Math.max(2, innerHeight / (cabin.offsetHeight * .53));
    }
    const { approach, run, glass, arrival, settle, notes, light } = railPose(progress);
    const w = innerWidth, h = innerHeight;
    const cover = Math.max(w / 1536, h / 1024) * 1.02;
    const enter = Math.max(w / pane.width, h / pane.height);
    const start = rect.width / 1536;
    const scale = start * (cover / start) ** approach * (enter / cover) ** glass;
    const pan = Math.min(1, progress / .4);
    const center = pan * pan * (3 - 2 * pan);
    const x = (rect.left + rect.width / 2 - w / 2) * (1 - center);
    const y = (rect.top + rect.height / 2 - h / 2) * (1 - center);
    // Let the reflected sky dissolve outwards without a hard edge on the glass.
    interior.style.maskImage = arrival > 0 && arrival < 1
      ? `radial-gradient(ellipse farthest-corner, black ${100*arrival}%, transparent ${100*arrival+48}%)`
      : "";
    if (progress >= .66) {
      const lift = (h/2 - cabinCenter) * (1 - settle);
      cabin.style.transform = `translateY(${lift}px) scale(${cabinScale ** (1 - settle)})`;
      carriage.style.setProperty("--notes", String(notes));
    }

    // Project the full-resolution canvas with the same camera as the studio.
    // On narrow screens start tracking the pane before the sides disappear.
    const portrait = Math.max(0, Math.min(1, h / w - 1));
    const tracking = run + (1 - run) * portrait * approach * .86;
    const focusX = Math.max(Math.min(768, w / (2 * scale)), 768 + (pane.x - 768) * tracking);
    const focusY = Math.max(Math.min(512, h / (2 * scale)), 512 + (pane.y - 512) * tracking);
    const offsetX = (768 - focusX) * scale;
    const offsetY = (512 - focusY) * scale;
    shot.hidden = arrival === 1;
    shot.style.transform = `translate3d(${w/2+x-focusX*scale}px,${h/2+y-focusY*scale}px,0) scale(${scale})`;
    shot.style.setProperty("--glint", String(Math.sin(light * Math.PI) * .84));
    shot.style.setProperty("--sweep", `${light * 62 - 31}%`);
    // A phone-sized paper can grow to over 20×. Keep the studio layer
    // bounded and carry the last part of the zoom on the painting alone.
    const magnification = scale / start;
    const mobile = w <= 760;
    const handoff = Math.min(1, Math.max(0, magnification - 2));
    const zoom = mobile
      ? Math.min(magnification, 3) - .5 * handoff ** 2
      : Math.min(3, magnification);
    const paper = mobile ? handoff * (2 - handoff) : Number(magnification > 3);
    shot.style.setProperty("--paper", String(paper));
    if (approach === 1) return "none";
    const tx = x + offsetX - (rect.left + rect.width/2 - w/2) * zoom;
    const ty = y + offsetY - (rect.top + rect.height/2 - h/2) * zoom;
    const limit = (shift: number, size: number) => Math.sign(shift) * Math.min(Math.abs(shift), size * (zoom - 1) / 2);
    return `translate3d(${limit(tx,w)}px,${limit(ty,h)}px,0) scale(${zoom})`;
  }

  return { paint, invalidate: () => { rect = undefined; } };
}
