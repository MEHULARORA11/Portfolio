"use client";

import { Children, Fragment, useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FadeIn } from "@/components/ui/fade-in";
import { createTitleDust } from "@/components/ui/title-dust";
import { cn } from "@/lib/utils";

const DOTS_PER_SIDE = 280;
const DOTS_PER_PIXEL = 0.75;
const MIN_SIDE = 56; // Narrower than this and the title fills the row by itself.
const TITLE_GAP = 26;
const BLEED = 36;
const TOUCH_RADIUS = 64;
const MAX_FRAME = 1 / 30;

/** Roughly normal, so dots cluster on the line and thin out away from it. */
const spread = () => (Math.random() + Math.random() + Math.random()) / 1.5 - 1;

const createDots = () =>
  Array.from({ length: DOTS_PER_SIDE * 2 }, (_, index) => ({
    side: index % 2,
    order: Math.floor(index / 2),
    at: Math.random(), // 0 at the page edge, 1 at the title.
    drift: spread(),
    speed: 0.6 + Math.random() * 0.8,
    turn: 0.25 + Math.random() * 0.5, // Where it takes on the accent colour.
    size: 0.5 + Math.random() * 0.8,
    alpha: 0.35 + Math.random() * 0.65,
    looseX: spread() * 120,
    looseY: spread() * 90,
  }));

/** Dust that streams in from both page edges, narrows to meet the title and forms its letters. */
function useHeadingDust() {
  const rowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const row = rowRef.current;
    const title = titleRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!row || !title || !canvas || !context) return;

    const dots = createDots();
    const titleDust = createTitleDust(title);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0, inside: false, strength: 0 };
    let colors = { near: "", far: "", solid: "" };
    let width = 0;
    let height = 0;
    let side = 0;
    let gathered = 0;
    let time = 0;
    let frame = 0;
    let last = 0;
    let visible = false;

    const measure = () => {
      width = row.offsetWidth;
      height = row.offsetHeight + BLEED * 2;
      side = (width - title.offsetWidth) / 2 - TITLE_GAP + parseFloat(getComputedStyle(title).paddingLeft);
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      titleDust.measure(canvas);
    };

    const draw = (step: number) => {
      context.clearRect(0, 0, width, height);
      const still = reduced.matches;
      const middle = canvas.getBoundingClientRect().top + height / 2;
      const target = still ? 1 : Math.min(Math.max((window.innerHeight - middle) / (window.innerHeight * 0.32), 0), 1);
      gathered += still ? target - gathered : (target - gathered) * (1 - Math.exp(-step * 5));
      pointer.strength += ((pointer.inside && !still ? 1 : 0) - pointer.strength) * (1 - Math.exp(-step * 9));
      time += step;

      titleDust.draw(context, {
        step, time, gathered, pointer, colors, still,
        arrived: middle < window.innerHeight * 0.82,
      });
      if (side < MIN_SIDE) return;

      const count = Math.min(DOTS_PER_SIDE, side * DOTS_PER_PIXEL);
      const loose = (1 - gathered) ** 2;
      const flare = Math.min(height * 0.26, 34);

      for (const dot of dots) {
        if (dot.order >= count) continue;
        dot.at = (dot.at + step * dot.speed * 0.07) % 1;
        const at = dot.at;
        const narrowing = (1 - at) ** 1.6;
        let x = at * side;
        if (dot.side === 1) x = width - x;
        let y = height / 2 + dot.drift * (1.8 + flare * narrowing) + Math.sin(at * 7 + time * 0.7) * 7 * narrowing;
        x += dot.looseX * loose;
        y += dot.looseY * loose;

        if (pointer.strength > 0.01) {
          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < TOUCH_RADIUS) {
            const push = (1 - distance / TOUCH_RADIUS) ** 2 * 36 * dot.speed * pointer.strength;
            x += (dx / distance) * push;
            y += (dy / distance) * push;
          }
        }

        // Fade at both ends so dots never pop in or hit the letters.
        const ends = Math.min(at / 0.18, (1 - at) / 0.06, 1);
        context.globalAlpha = dot.alpha * ends * (0.15 + 0.85 * gathered);
        context.fillStyle = at > dot.turn ? colors.near : colors.far;
        context.beginPath();
        context.arc(x, y, dot.size, 0, Math.PI * 2);
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const step = Math.min((now - last) / 1000, MAX_FRAME);
      last = now;
      draw(step);
      frame = requestAnimationFrame(tick);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      const style = getComputedStyle(canvas);
      colors = { near: style.color, far: style.getPropertyValue("--muted-foreground"), solid: style.getPropertyValue("--foreground") };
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
      pointer.inside = true;
    };
    const handleLeave = () => { pointer.inside = false; };

    measure();
    let active = true;
    document.fonts.ready.then(() => { if (active) { measure(); update(); } });
    // The title is watched too: its width changes when the web font arrives.
    const resize = new ResizeObserver(() => { measure(); update(); });
    resize.observe(row);
    resize.observe(title);
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    view.observe(canvas);
    // Theme and season both change attributes on <html>.
    const theme = new MutationObserver(update);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-season"] });
    reduced.addEventListener("change", update);
    row.addEventListener("pointermove", handleMove);
    row.addEventListener("pointerleave", handleLeave);

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      theme.disconnect();
      reduced.removeEventListener("change", update);
      row.removeEventListener("pointermove", handleMove);
      row.removeEventListener("pointerleave", handleLeave);
    };
  }, []);

  return { rowRef, titleRef, canvasRef };
}

type TextNode = string | number;

/** Words settle one after another while the title above takes shape. */
function Intro({ children, className }: { children: string; className?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.p
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView="shown"
      viewport={{ once: true, margin: "-40px" }}
      variants={{ hidden: {}, shown: { transition: { delayChildren: 0.35, staggerChildren: 0.045 } } }}
    >
      {children.trim().split(/\s+/).map((word, index) => (
        <Fragment key={index}>
          {index > 0 && " "}
          <motion.span
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: 10 },
              shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] } },
            }}
          >
            {word}
          </motion.span>
        </Fragment>
      ))}
    </motion.p>
  );
}

export function SectionHeading({
  title,
  children,
  size = "default",
}: {
  title: string;
  /** Intro line under the title. Plain text only, as it is split into words. */
  children?: TextNode | TextNode[];
  size?: "default" | "display";
}) {
  const { rowRef, titleRef, canvasRef } = useHeadingDust();

  return (
    <FadeIn className="text-center">
      <div ref={rowRef} className="relative">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 max-w-none text-season-ink"
          style={{ top: -BLEED }}
        />
        <h2
          className={cn(
            "relative display-accent whitespace-nowrap",
            size === "display"
              ? "text-[clamp(6.5rem,34vw,15rem)] leading-[0.95]"
              : "text-[clamp(3rem,15vw,7.5rem)] leading-[1.05]"
          )}
        >
          <span ref={titleRef} className="-m-[0.12em] inline-block p-[0.12em]">{title}</span>
        </h2>
      </div>
      {children && (
        <Intro className="section-intro mx-auto mt-4 lg:text-lg lg:leading-relaxed">
          {Children.toArray(children).join("")}
        </Intro>
      )}
    </FadeIn>
  );
}
