"use client";

import { useEffect, useRef, type RefObject } from "react";

const BLEED = 48; // Room around the rail for loose dust.
const RING_DOTS = 340;
const LINK_DOTS = 110;
const SCATTER = 130;
const TOUCH_RADIUS = 58;
const MAX_FRAME = 1 / 30;

interface Dot {
  ring: number;
  link: boolean;
  at: number; // Angle on a ring, or 0-1 along a link.
  drift: number; // Distance from the ideal line.
  speed: number;
  size: number;
  alpha: number;
  looseX: number;
  looseY: number;
}

interface Ring {
  x: number;
  y: number;
  radius: number;
  current: boolean;
  gathered: number;
}

/** Roughly normal, so dots cluster on the line and thin out away from it. */
const spread = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;

function createDots(rings: number): Dot[] {
  const dots: Dot[] = [];
  for (let ring = 0; ring < rings; ring++) {
    const count = RING_DOTS + (ring < rings - 1 ? LINK_DOTS : 0);
    for (let i = 0; i < count; i++) {
      const link = i >= RING_DOTS;
      dots.push({
        ring,
        link,
        at: link ? Math.random() : Math.random() * Math.PI * 2,
        drift: spread(),
        speed: 0.6 + Math.random() * 0.8,
        size: 0.5 + Math.random() * 0.8,
        alpha: 0.35 + Math.random() * 0.65,
        looseX: spread() * SCATTER,
        looseY: spread() * SCATTER,
      });
    }
  }
  return dots;
}

/** Dust that gathers into a ring around each date and streams between them. */
export function TimelineDust({ listRef }: { listRef: RefObject<HTMLOListElement | null> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!list || !canvas || !context) return;

    const nodes = [...list.querySelectorAll<HTMLElement>("[data-ring]")];
    const dots = createDots(nodes.length);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, inside: false, strength: 0 };
    let rings: Ring[] = [];
    let colors = { current: "", past: "" };
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let visible = false;

    const readColors = () => {
      const style = getComputedStyle(canvas);
      colors = { current: style.color, past: style.getPropertyValue("--muted-foreground") };
    };

    const measure = () => {
      const box = list.getBoundingClientRect();
      // The rail can sit anywhere in the list, so the canvas follows the rings.
      const railLeft = (nodes[0]?.getBoundingClientRect().left ?? box.left) - box.left;
      rings = nodes.map((node, index) => {
        const rect = node.getBoundingClientRect();
        return {
          x: rect.left - box.left - railLeft + rect.width / 2 + BLEED,
          y: rect.top - box.top + rect.height / 2 + BLEED,
          radius: rect.width / 2 - 4,
          current: node.dataset.current === "true",
          gathered: rings[index]?.gathered ?? 0,
        };
      });
      width = (nodes[0]?.offsetWidth ?? 0) + BLEED * 2;
      height = box.height + BLEED * 2;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.left = `${railLeft - BLEED}px`;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = (step: number) => {
      const still = reduced.matches;
      const top = canvas.getBoundingClientRect().top;
      const viewport = window.innerHeight;

      for (const ring of rings) {
        // Fully gathered once the ring is a third of the way up the screen.
        const target = still ? 1 : Math.min(Math.max((viewport - (top + ring.y)) / (viewport * 0.34), 0), 1);
        ring.gathered += still ? target - ring.gathered : (target - ring.gathered) * (1 - Math.exp(-step * 5));
      }
      pointer.strength += ((pointer.inside && !still ? 1 : 0) - pointer.strength) * (1 - Math.exp(-step * 9));

      context.clearRect(0, 0, width, height);
      for (const dot of dots) {
        const ring = rings[dot.ring];
        const next = rings[dot.ring + 1];
        let x: number;
        let y: number;
        let gathered = ring.gathered;
        let current = ring.current;

        if (dot.link) {
          dot.at = (dot.at + step * dot.speed * 0.16) % 1;
          const from = ring.y + ring.radius;
          const to = next.y - next.radius;
          // Flared at both ends so the stream melts into the rings.
          const flare = 1 + 5 * Math.pow(Math.abs(dot.at * 2 - 1), 6);
          x = ring.x + dot.drift * 1.6 * flare;
          y = from + (to - from) * dot.at;
          gathered = Math.min(ring.gathered, next.gathered + 0.35);
          current = ring.current && dot.at < 0.6;
        } else {
          dot.at += step * dot.speed * 0.09;
          const wobble = Math.sin(dot.at * 3 + dot.speed * 9) * 1.2;
          const radius = ring.radius + dot.drift * 5 + wobble;
          x = ring.x + Math.cos(dot.at) * radius;
          y = ring.y + Math.sin(dot.at) * radius;
        }

        const loose = (1 - gathered) ** 2;
        x += dot.looseX * loose;
        y += dot.looseY * loose;

        if (pointer.strength > 0.01) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < TOUCH_RADIUS) {
            const push = (1 - distance / TOUCH_RADIUS) ** 2 * 34 * dot.speed * pointer.strength;
            x += (dx / distance) * push;
            y += (dy / distance) * push;
          }
        }

        context.globalAlpha = dot.alpha * (0.15 + 0.85 * gathered) * (current ? 1 : 0.75);
        context.fillStyle = current ? colors.current : colors.past;
        context.beginPath();
        context.arc(x, y, dot.size, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const tick = (time: number) => {
      const step = Math.min((time - last) / 1000, MAX_FRAME);
      last = time;
      draw(step);
      frame = requestAnimationFrame(tick);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      readColors();
      if (visible && !reduced.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else {
        draw(0);
      }
    };

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.inside = pointer.x > 0 && pointer.x < width && pointer.y > 0 && pointer.y < height;
    };
    const handleLeave = () => { pointer.inside = false; };

    measure();
    const resize = new ResizeObserver(() => { measure(); update(); });
    resize.observe(list);
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    view.observe(canvas);
    // Theme and season both change attributes on <html>.
    const theme = new MutationObserver(update);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-season"] });
    reduced.addEventListener("change", update);
    list.addEventListener("pointermove", handleMove);
    list.addEventListener("pointerleave", handleLeave);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      theme.disconnect();
      reduced.removeEventListener("change", update);
      list.removeEventListener("pointermove", handleMove);
      list.removeEventListener("pointerleave", handleLeave);
    };
  }, [listRef]);

  // Presentational list item: keeps the <ol> valid and out of the item count.
  return (
    <li
      aria-hidden="true"
      role="presentation"
      className="pointer-events-none absolute"
      style={{ top: -BLEED, left: 0, margin: 0 }}
    >
      <canvas ref={canvasRef} className="relative block max-w-none text-season-ink" />
    </li>
  );
}
