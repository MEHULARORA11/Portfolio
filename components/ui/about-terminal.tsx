"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import { projects } from "@/lib/data";
import { cn } from "@/lib/utils";
import styles from "./about-terminal.module.css";

type Token = [text: string, color: string];

interface Line {
  kind: "code" | "command" | "output";
  tokens: Token[];
}

const KEYWORD = "text-sky-300";
const NAME = "text-slate-100";
const KEY = "text-season-accent";
const STRING = "text-emerald-200";
const MARK = "text-slate-500";

const property = (key: string, value: string): Line => ({
  kind: "code",
  tokens: [[`  ${key}`, KEY], [": ", MARK], [`"${value}"`, STRING], [",", MARK]],
});

const output = (label: string, value: string): Line => ({
  kind: "output",
  tokens: [["✓ ", "text-emerald-300"], [label.padEnd(9), MARK], [value, NAME]],
});

const liveProjects = projects.filter(({ status }) => status === "live").length;

const lines: Line[] = [
  { kind: "code", tokens: [["export const ", KEYWORD], ["aboutMe", NAME], [" = {", MARK]] },
  property("role", "Full stack AI engineer"),
  property("availableFor", "Any live project"),
  property("collaborations", "Open"),
  { kind: "code", tokens: [["};", MARK]] },
  { kind: "command", tokens: [["$ ", "text-emerald-300"], ["bun run about-me.ts", NAME]] },
  output("studying", "B.Tech CSE, 2025 to 2029"),
  output("shipped", `${liveProjects} projects, all live`),
  output("status", "Available for work"),
];

const lengthOf = ({ tokens }: Line) => tokens.reduce((sum, [text]) => sum + text.length, 0);
const END = { line: lines.length - 1, column: lengthOf(lines[lines.length - 1]) };

/** Pause before the next keystroke. Uneven on purpose, like a person typing. */
function pauseAfter(line: number, column: number) {
  if (column < lengthOf(lines[line])) return 16 + Math.random() * 38;
  const next = lines[line + 1];
  if (next?.kind === "command") return 650;
  if (next?.kind === "output") return lines[line].kind === "command" ? 520 : 170;
  return 150 + Math.random() * 120;
}

function TerminalLine({ line, typed }: { line: Line; typed: number }) {
  let start = 0;
  return line.tokens.map(([text, color], index) => {
    const visible = Math.max(0, Math.min(text.length, typed - start));
    start += text.length;
    return (
      <span key={index} className={color}>
        {text.slice(0, visible)}
      </span>
    );
  });
}

export function AboutTerminal() {
  const terminalRef = useRef<HTMLElement>(null);
  const [run, setRun] = useState(0);
  const [cursor, setCursor] = useState({ line: 0, column: 0 });
  const done = cursor.line === END.line && cursor.column === END.column;

  // Start the first time the terminal is properly on screen.
  useEffect(() => {
    const terminal = terminalRef.current;
    if (!terminal) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRun(1);
        observer.disconnect();
      },
      { threshold: 0.35 }
    );
    observer.observe(terminal);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (run === 0) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let { line, column } = still ? END : { line: 0, column: 0 };
    let timer = 0;

    const type = () => {
      setCursor({ line, column });
      const length = lengthOf(lines[line]);
      if (column >= length && line === END.line) return;
      timer = window.setTimeout(() => {
        if (column < length) {
          column += 1;
        } else {
          line += 1;
          // Program output lands a whole line at a time.
          column = lines[line].kind === "output" ? lengthOf(lines[line]) : 0;
        }
        type();
      }, pauseAfter(line, column));
    };

    timer = window.setTimeout(type, still ? 0 : 250);
    return () => window.clearTimeout(timer);
  }, [run]);

  return (
    <figure
      ref={terminalRef}
      className="w-full overflow-hidden rounded-xl border border-border bg-[#0b0e14] shadow-[0_24px_70px_-42px_rgba(0,0,0,0.7)]"
    >
      <figcaption className="sr-only">
        I am a full stack AI engineer, open to any live project and collaborations. I am studying
        B.Tech CSE from 2025 to 2029 and have {liveProjects} live projects.
      </figcaption>
      <div className="flex h-11 items-center gap-2 border-b border-white/10 bg-white/[0.035] pr-2 pl-4">
        <span aria-hidden="true" className="size-2.5 rounded-full bg-[#fb7185]" />
        <span aria-hidden="true" className="size-2.5 rounded-full bg-[#fbbf24]" />
        <span aria-hidden="true" className="size-2.5 rounded-full bg-[#4ade80]" />
        <span aria-hidden="true" className="ml-3 font-mono text-xs text-slate-400">about-me.ts</span>
        <button
          type="button"
          onClick={() => {
            setCursor({ line: 0, column: 0 });
            setRun((current) => current + 1);
          }}
          aria-label="Replay terminal"
          className={cn(
            "ml-auto grid size-8 place-items-center rounded-md text-slate-400 transition-[opacity,color] duration-300 hover:text-slate-100 focus-visible:-outline-offset-2",
            !done && "invisible opacity-0"
          )}
        >
          <RotateCcw className="size-3.5" />
        </button>
      </div>

      <pre
        aria-hidden="true"
        className="m-0 overflow-x-auto py-5 font-mono text-[0.68rem] leading-7 text-slate-200 sm:text-[0.78rem]"
      ><code className="block w-max min-w-full">{lines.map((line, index) => {
        const active = index === cursor.line;
        const typed = index < cursor.line ? Infinity : active ? cursor.column : 0;
        return (
          // Every row keeps its height, so nothing below moves while typing.
          <span
            key={index}
            data-active={active}
            className={cn(
              styles.line,
              line.kind === "command" && styles.command,
              line.kind === "output" && index <= cursor.line && styles.output
            )}
          >
            <span className="mr-4 inline-block w-3 text-right text-slate-600 select-none">
              {line.kind === "code" ? index + 1 : ""}
            </span>
            <TerminalLine line={line} typed={typed} />
            {active && <span className={styles.caret} data-idle={done || cursor.column === 0} />}
          </span>
        );
      })}</code></pre>
    </figure>
  );
}
