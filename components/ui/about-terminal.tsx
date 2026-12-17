"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import styles from "./about-terminal.module.css";

const codeLines = [
  "export const aboutMe = {",
  '  role: "Full stack AI engineer",',
  '  availableFor: "Any live project",',
  '  collaborations: "Open",',
  "};",
];

let elapsed = 240;
const typedLines = codeLines.map((text) => {
  const delay = elapsed;
  const duration = text.length * 22;
  elapsed += duration + 90;
  return { text, delay, duration };
});

export function AboutTerminal() {
  const terminalRef = useRef<HTMLElement>(null);
  const [playback, setPlayback] = useState(0);

  useEffect(() => {
    const terminal = terminalRef.current;
    if (!terminal) return;

    let wasVisible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !wasVisible) {
          setPlayback((current) => current + 1);
        }
        wasVisible = entry.isIntersecting;
      },
      { threshold: 0.35 }
    );

    observer.observe(terminal);
    return () => observer.disconnect();
  }, []);

  return (
    <figure
      ref={terminalRef}
      className="w-full overflow-hidden rounded-xl border border-border bg-[#0b0e14] shadow-[0_24px_70px_-42px_rgba(0,0,0,0.7)]"
    >
      <figcaption className="sr-only">
        I am a full stack AI engineer, open to any live project and collaborations.
      </figcaption>
      <div aria-hidden="true" className="flex h-11 items-center gap-2 border-b border-white/10 bg-white/[0.035] px-4">
        <span className="size-2.5 rounded-full bg-[#fb7185]" />
        <span className="size-2.5 rounded-full bg-[#fbbf24]" />
        <span className="size-2.5 rounded-full bg-[#4ade80]" />
        <span className="ml-3 font-mono text-xs text-slate-400">about-me.ts</span>
      </div>
      <pre
        key={playback}
        aria-hidden="true"
        className="m-0 min-h-56 overflow-x-auto px-4 py-7 font-mono text-[0.68rem] leading-8 text-slate-200 sm:px-6 sm:text-[0.78rem]"
      ><code>{typedLines.map(({ text, delay, duration }, index) => (
        <span key={index} className={styles.line} style={{
          animationDelay: `${delay}ms`,
          animationDuration: `${duration}ms`,
          animationTimingFunction: `steps(${text.length}, end)`,
        } as CSSProperties}>
          <span className="mr-4 inline-block w-3 select-none text-right text-slate-600">{index + 1}</span>
          <span className={index === 0 ? "text-sky-300" : index === 4 ? "text-slate-400" : "text-emerald-200"}>{text}</span>
        </span>
      ))}</code></pre>
    </figure>
  );
}
