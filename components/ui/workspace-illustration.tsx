"use client";

import { useRef } from "react";
import { useInView } from "motion/react";
import styles from "./workspace-illustration.module.css";

const codeLines = [
  [41, 36, 94], [52, 47, 65], [52, 58, 110], [63, 69, 80],
  [63, 80, 51], [52, 91, 24], [41, 102, 13],
];

export function WorkspaceIllustration() {
  const drawing = useRef<SVGSVGElement>(null);
  const visible = useInView(drawing, { amount: 0.55, once: true });

  return (
    <svg
      ref={drawing}
      aria-hidden="true"
      viewBox="0 0 500 360"
      className={styles.desk}
      data-visible={visible}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
    >
      <defs>
        <pattern id="desk-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1" fill="currentColor" stroke="none" />
        </pattern>
        <linearGradient id="desk-top" x1="0" y1="0" x2="0.85" y2="1">
          <stop stopColor="var(--highlight)" />
          <stop offset="1" stopColor="var(--solid)" />
        </linearGradient>
        <linearGradient id="desk-glass" x1="0" y1="0" x2="0.9" y2="1">
          <stop stopColor="#0d131f" />
          <stop offset="1" stopColor="var(--glass)" />
        </linearGradient>
        <path id="desk-star" d="M0-13Q1-1 12 0Q1 1 0 13Q-1 1-12 0Q-1-1 0-13" />
      </defs>

      <rect y="14" width="500" height="320" fill="url(#desk-dots)" stroke="none" className={styles.dots} />
      <g stroke="none" fill="currentColor" className={styles.stars}>
        <use href="#desk-star" transform="translate(72 98) scale(.9)" />
        <use href="#desk-star" transform="translate(123 50) scale(.45)" />
        <use href="#desk-star" transform="translate(398 65) scale(1.2)" />
        <use href="#desk-star" transform="translate(425 86) scale(.5)" />
        <use href="#desk-star" transform="translate(395 318) scale(.75)" />
      </g>

      {/* Floating work surface and its lower edge */}
      <path d="m22 224 273 109 185-74M52 246l181 72m231-44-71 28" opacity=".35" strokeDasharray="3 6" />
      <path d="m20 203 275 110 185-74v10l-185 74L20 213Z" fill="var(--shade)" />
      <path d="m20 203 185-74 275 110-185 74Z" fill="url(#desk-top)" />
      <path d="M295 313v10m10.5-8.5 20-8" />
      <path d="m35 202 260 104 168-67" opacity=".35" />

      {/* Planter */}
      <g transform="translate(127 169)">
        <ellipse rx="28" ry="10" cy="4" cx="-7" fill="var(--shadow)" stroke="none" />
        <path d="M-20-25-16-3C-14 6 14 6 16-3l4-22" fill="var(--solid)" />
        <ellipse cy="-25" rx="20" ry="7" fill="var(--shade)" />
        <path d="M-17-17Q0-8 17-17" opacity=".5" />
        <path d="M0-25Q-20-48-4-72 11-47 0-25Z" fill="var(--highlight)" />
        <path d="M1-25Q-23-24-29-51-6-50 1-25ZM1-25Q1-53 24-59 22-32 1-25Z" fill="var(--solid)" />
        <path d="M-3-54 0-26M12-45 0-26-16-41" />
      </g>

      {/* Monitor base and aluminium enclosure */}
      <path d="m186 219 63-25 99 39-62 25Z" fill="var(--shadow)" stroke="none" />
      <path d="m202 222 57-23 72 29v5l-57 23-72-29Z" fill="var(--shade)" />
      <path d="m202 222 57-23 72 29-57 23Z" fill="var(--solid)" />
      <path d="m234 221 13-6q6-3 6-10v-41l38 15v41q0 7-6 10l-13 6Z" fill="var(--highlight)" />
      <path d="M266 171v40q0 9-9 12l-7 3" opacity=".45" />
      <g transform="matrix(1 .4 0 1 159 18)">
        <rect x="7" y="-7" width="218" height="133" rx="9" fill="var(--highlight)" />
        <rect width="218" height="133" rx="9" fill="var(--shade)" />
        <rect x="7" y="7" width="204" height="115" rx="4" fill="url(#desk-glass)" />
        <path d="M9 24h200M29 25v95" opacity=".38" />
        <path d="M15 16h.1m6 0h.1m6 0h.1" stroke="var(--season-accent)" strokeWidth="3.5" />
        <path d="m94 16 30 0m67 0h11" opacity=".55" strokeWidth="3" />
        <path d="M105 127h8" strokeWidth="2" />
        <g stroke="var(--season-accent)" strokeWidth="3.5">
          {codeLines.map(([x, y, length], index) => (
            <g key={y}>
              <path d={`M17 ${y}h4`} opacity=".35" strokeWidth="2" />
              <path
                d={`M${x} ${y}h${length}`}
                strokeDasharray={index % 2 ? "16 6 27 6 36" : "28 6 13 6 42"}
                opacity={index % 3 ? 0.65 : 1}
                className={styles.line}
                style={{ animationDelay: `${index * 0.17}s` }}
              />
            </g>
          ))}
          <path d="M62 98v9" className={styles.cursor} />
          <path d="M180 35h19m-19 5h10m-10 5h15m-15 5h8m-8 5h17" opacity=".5" strokeWidth="2" />
        </g>
      </g>

      {/* A small speaker, keyboard and mouse in the same perspective */}
      <g transform="translate(399 236)">
        <path d="m-17-11 37-15 28 11-37 15Z" fill="var(--shadow)" stroke="none" />
        <path d="m-17-56 27-11 34 14v44L17 2-17-12Z" fill="var(--solid)" />
        <path d="m-17-56 34 14 27-11-34-14Z" fill="var(--highlight)" />
        <path d="M17-42V2L44-9v-44Z" fill="var(--shade)" />
        <g transform="skewY(21.8)">
          <circle cy="-29" r="11" fill="var(--shade)" />
          <circle cy="-29" r="5" />
          <path d="M-3-46h6" />
        </g>
      </g>
      <g transform="matrix(1 .4 -1 .4 164 215)">
        <rect y="5" x="5" width="128" height="44" rx="5" fill="var(--shade)" />
        <rect width="128" height="44" rx="5" fill="var(--solid)" />
        <path d="M7 8h115M7 17h115M7 26h115M7 35h25m64 0h25" strokeDasharray="6 4" strokeWidth="4" />
        <path d="M40 35h46" strokeWidth="4" />
        <rect x="141" transform="translate(-7 -17)" width="55" height="44" rx="7" fill="var(--shade)" />
      </g>
      <g transform="translate(7 14)">
        <path d="M300 275q-10-7 3-16 14-9 24-2 9 7-4 16-14 9-23 2Z" fill="var(--highlight)" />
        <path d="m310 256 17 7m-13-2-6 4" />
      </g>

      {/* Coffee */}
      <g transform="translate(88 205)">
        <ellipse rx="25" ry="10" fill="var(--shadow)" stroke="none" />
        <path d="M-14-24c-22-11-19 13 0 14" strokeWidth="4" />
        <path d="M-17-30v24c0 10 34 10 34 0v-24" fill="var(--highlight)" />
        <ellipse cy="-30" rx="17" ry="6" fill="var(--shade)" />
        <path d="m-6-10 2-8 4 6 4-6 2 8" strokeWidth="2" />
        <g className={styles.steam}>
          <path d="M-5-44c6-8-8-10-2-19" />
          <path d="M4-42c7-10-8-11-1-24" />
        </g>
      </g>
    </svg>
  );
}
