export function railTarget(position: number, delta: number, length: number, last: number) {
  const next = position + Math.max(-.19, Math.min(.19, delta / length));
  return next < .00001 ? 0 : next > last - .00001 ? last : next;
}

export function railTravel(root: HTMLElement, reduced: MediaQueryList) {
  const cabin = root.querySelector<HTMLElement>(".carriage")!;
  const fields = cabin.querySelector<HTMLElement>(".rail-fields")!;
  const sunset = cabin.querySelector<HTMLElement>(".rail-sunset")!;
  const poles = cabin.querySelector<HTMLElement>(".rail-poles")!;
  const marker = cabin.querySelector<SVGSVGElement>(".rail-route svg")!;
  const last = Number(cabin.dataset.stops) - 1;
  let position = 0, destination = 0, active = 0;
  let frame = 0, previous = 0;
  let edgeUntil = 0;
  const clamp = (value: number) => Math.min(last, Math.max(0, value));

  function render() {
    // Keep interpolation local to composited layers. The window and route
    // are query containers, so the transforms also adapt to viewport changes.
    const progress = position / Math.max(last, 1);
    const percent = progress * 100;
    fields.style.transform = `translate3d(calc(${percent}cqw - ${percent}%),0,0)`;
    marker.style.transform = `translate3d(calc(${percent}cqw - 50%),-50%,0)`;
    sunset.style.opacity = String(progress * .8);
    poles.style.transform = `translate3d(${-(progress * 4 % 1) * 100}cqw,0,0)`;
    const index = Math.round(position);
    if (index !== active) {
      active = index;
      cabin.dispatchEvent(new CustomEvent("rail:stop", { detail: index }));
    }
  }

  function tick(now: number) {
    if (cabin.querySelector("dialog[open]")) destination = position;
    const dt = Math.max(0, Math.min(64, now - previous));
    previous = now;
    position += (destination - position) * (1 - Math.exp(-dt / 145));
    if (Math.abs(position - destination) < .001 || reduced.matches) position = destination;
    render();
    frame = position === destination ? 0 : requestAnimationFrame(tick);
  }

  function move(to: number, instant = false) {
    destination = clamp(to);
    if (instant || reduced.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      position = destination;
      render();
    } else if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  return {
    reset() { move(0, true); edgeUntil = 0; },
    step(direction: number) {
      // A second quick swipe starts from the requested stop, even mid-animation.
      const next = clamp(Math.round(destination) + direction);
      if (next === destination) return false;
      move(next);
      return true;
    },
    travel(delta: number, length: number) {
      const now = performance.now();
      const next = railTarget(destination, delta, length, last);
      if (destination === next) {
        // Keep residual momentum at the terminus until the gesture ends.
        const settling = frame !== 0 || now < edgeUntil;
        if (settling) edgeUntil = now + 180;
        return settling;
      }
      move(next);
      edgeUntil = now + 180;
      return true;
    },
    dispose() {
      cancelAnimationFrame(frame);
    },
  };
}
