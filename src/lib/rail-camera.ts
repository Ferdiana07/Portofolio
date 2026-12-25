import type { railPose } from "./scene-transition";

// Pixel coordinates inside the second pane of the 1536 × 1024 painting.
// The safe rectangle excludes the sloping wooden transom and brass trim.
const pane = { x: 388, y: 458, width: 188, height: 218 };

export function railProjection(progress: number, pose: ReturnType<typeof railPose>,
  rect: Pick<DOMRect, "left" | "top" | "width" | "height">, w: number, h: number) {
  const { approach, run, glass } = pose;
  const cover = Math.max(w / 1536, h / 1024) * 1.02;
  const enter = Math.max(w / pane.width, h / pane.height);
  const start = rect.width / 1536;
  const scale = start * (cover / start) ** approach * (enter / cover) ** glass;
  const pan = Math.min(1, progress / .4);
  const center = pan * pan * (3 - 2 * pan);
  const x = (rect.left + rect.width / 2 - w / 2) * (1 - center);
  const y = (rect.top + rect.height / 2 - h / 2) * (1 - center);
  // Project the full-resolution canvas with the same camera as the studio.
  // On narrow screens start tracking the pane before the sides disappear.
  const portrait = Math.max(0, Math.min(1, h / w - 1));
  const tracking = run + (1 - run) * portrait * approach * .86;
  const focusX = Math.max(Math.min(768, w / (2 * scale)), 768 + (pane.x - 768) * tracking);
  const focusY = Math.max(Math.min(512, h / (2 * scale)), 512 + (pane.y - 512) * tracking);
  const offsetX = (768 - focusX) * scale;
  const offsetY = (512 - focusY) * scale;
  // Move the entire wall around the print. Clamp the camera, never the
  // painting alone, so even a mount near the edge stays fixed to the wall.
  const zoom = scale / start;
  const limit = (shift: number, size: number) =>
    Math.sign(shift) * Math.min(Math.abs(shift), size * (zoom - 1) / 2);
  const tx = limit(x + offsetX - (rect.left + rect.width/2 - w/2) * zoom, w);
  const ty = limit(y + offsetY - (rect.top + rect.height/2 - h/2) * zoom, h);
  const left = approach === 1 ? w/2 - focusX*scale : w/2 + tx + (rect.left - w/2) * zoom;
  const top = approach === 1 ? h/2 - focusY*scale : h/2 + ty + (rect.top - h/2) * zoom;
  return { tx, ty, zoom, left, top, scale };
}

export function railCamera(root: HTMLElement) {
  const print = root.querySelector<HTMLElement>(".rail-mount .rail-print")!;
  const gallery = print.closest<HTMLElement>(".journey-panel")!;
  const shot = root.querySelector<HTMLElement>(".rail-shot")!;
  const carriage = root.querySelector<HTMLElement>(".carriage")!;
  const cabin = root.querySelector<HTMLElement>(".rail-cabin")!;
  let cabinCenter = 0, cabinScale = 1;
  let rect: DOMRect | undefined;

  function paint(progress: number, pose: ReturnType<typeof railPose> | null) {
    if (!progress || !pose) {
      if (rect || !shot.hidden) {
        shot.hidden = true;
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
    const { approach, arrival, settle, notes, light } = pose;
    const h = innerHeight;
    // The incoming panel crossfades over the glint on the glass.
    if (progress >= .66) {
      const lift = (h/2 - cabinCenter) * (1 - settle);
      cabin.style.transform = `translateY(${lift}px) scale(${cabinScale ** (1 - settle)})`;
      carriage.style.setProperty("--notes", String(notes));
    }

    const { tx, ty, zoom, left, top, scale } = railProjection(progress, pose, rect, innerWidth, h);
    shot.hidden = arrival === 1;
    shot.style.transform = `translate3d(${left}px,${top}px,0) scale(${scale})`;
    shot.style.setProperty("--glint", String(Math.sin(light * Math.PI) * .84));
    shot.style.setProperty("--sweep", `${light * 62 - 31}%`);
    return approach === 1 ? "none" : `translate3d(${tx}px,${ty}px,0) scale(${zoom})`;
  }

  return { paint, invalidate: () => { rect = undefined; } };
}
