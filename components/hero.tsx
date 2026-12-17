"use client";

import Image from "next/image";
import profilePhoto from "@/public/pfp.jpg";
import { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight, FileText } from "lucide-react";
import { ViewCounter } from "@/components/view-counter";
import { PROFILE_ROLE } from "@/lib/profile";
import SocialFlipButton from "@/components/ui/social-flip-button";
import posthog from "posthog-js";

const headlines = [
  ["Building scalable", "systems & agents."],
  ["Architecting", "full-stack solutions."],
  ["Crafting intelligent", "AI agents."],
];

function Portrait() {
  return (
    <div className="relative grid size-24 shrink-0 place-items-center md:size-52 lg:size-64">
      <svg
        aria-hidden="true"
        viewBox="0 0 320 320"
        className="pointer-events-none absolute w-[128%] overflow-visible text-season-ink"
      >
        <g fill="none" stroke="currentColor">
          <circle cx="160" cy="160" r="108" opacity=".38" />
          <circle cx="160" cy="160" r="128" opacity=".22" strokeDasharray="2 5" />
          <circle cx="160" cy="160" r="152" opacity=".12" />
          <ellipse cx="160" cy="160" rx="188" ry="56" opacity=".4" transform="rotate(-28 160 160)" />
        </g>
        <g fill="currentColor">
          <circle cx="31" cy="80" r="3" />
          <circle cx="282" cy="199" r="3" />
          <circle cx="96" cy="271" r="2" />
          <path d="M246 20Q246 34 260 34Q246 34 246 48Q246 34 232 34Q246 34 246 20M20 244Q20 254 30 254Q20 254 20 264Q20 254 10 254Q20 254 20 244" />
        </g>
      </svg>
      <div className="relative size-3/4 overflow-hidden rounded-full bg-season-accent shadow-[0_0_90px_color-mix(in_srgb,var(--season-accent)_20%,transparent)]">
        <Image
          src={profilePhoto}
          alt="Mehul Arora"
          fill
          sizes="(min-width: 1024px) 192px, (min-width: 768px) 156px, 72px"
          preload
          className="object-cover mix-blend-luminosity"
        />
      </div>
    </div>
  );
}

export function Hero() {
  const [headlineIndex, setHeadlineIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion) return;
    const interval = setInterval(() => {
      setHeadlineIndex((prev) => (prev + 1) % headlines.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [reduceMotion]);

  const [lead, emphasis] = headlines[headlineIndex];

  return (
    <section
      id="home"
      className="grid items-center gap-y-6 pt-28 pb-12 md:grid-cols-[minmax(0,1fr)_35%] md:gap-x-8 md:gap-y-4 md:pt-40 md:pb-20 lg:gap-x-14 lg:pt-44 lg:pb-24"
    >
      <div className="@container min-w-0 text-center md:row-span-2 md:text-left">
        <div className="mb-6 flex items-center justify-center gap-4 text-[0.8125rem] text-muted-foreground md:justify-start lg:mb-7">
          <span className="inline-flex items-center gap-2.5">
            <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10 dark:bg-emerald-400" />
            Available for work
          </span>
          <span className="h-3.5 w-px bg-border" />
          <ViewCounter />
        </div>

        <h1 className="text-[clamp(2rem,11.6cqi,4.5rem)] leading-[1.08] font-semibold tracking-[-0.055em]">
          <motion.span
            key={headlineIndex}
            initial={reduceMotion ? false : { opacity: 0.4, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="block"
          >
            {lead}{" "}
            <span className="display-accent block text-[1.2em] leading-[1.06]">
              {emphasis}
            </span>
          </motion.span>
        </h1>

        <p className="mx-auto mt-6 max-w-[32rem] text-base leading-relaxed text-muted-foreground md:mx-0 lg:text-lg lg:leading-relaxed">
          Hi, I’m <strong className="font-medium text-foreground">Mehul Arora</strong>. I build production‑grade web, mobile and AI applications, highly concurrent systems, and AI‑driven agents.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 md:mt-8 md:justify-start">
          <a
            href="#projects"
            className="group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-season-ink sm:px-6"
          >
            View Work
            <ArrowUpRight className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
          </a>
          <a
            href="/Mehul_Arora_Resume.pdf"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => posthog.capture("resume_opened", { source: "hero" })}
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full border border-border px-5 text-sm font-medium text-foreground transition-colors hover:border-season-ink/50 hover:bg-muted sm:px-6"
          >
            <FileText className="size-4 text-muted-foreground" />
            Resume
          </a>
        </div>
      </div>

      <div className="row-start-1 flex items-center justify-center gap-7 md:col-start-2 md:flex-col md:gap-10 md:self-end md:text-center">
        <Portrait />
        <div>
          <p className="text-2xl font-semibold tracking-[-0.04em]">Mehul Arora</p>
          <p className="mt-1 text-sm text-muted-foreground">{PROFILE_ROLE}</p>
        </div>
      </div>
      <SocialFlipButton className="mx-auto md:col-start-2 md:self-start" />
    </section>
  );
}
