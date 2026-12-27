"use client";

import { useRef } from "react";
import { FadeIn } from "@/components/ui/fade-in";
import { SectionHeading } from "@/components/ui/section-heading";
import { TimelineDust } from "@/components/ui/timeline-dust";
import { timeline } from "@/lib/data";
import { cn } from "@/lib/utils";

export function Timeline() {
  const listRef = useRef<HTMLOListElement>(null);

  return (
    <section id="timeline" className="portfolio-section">
      <SectionHeading title="Timeline">
        What I’m doing now, and what came before it.
      </SectionHeading>

      <ol ref={listRef} className="relative mt-10 space-y-16 md:mt-14 md:space-y-20">
        <TimelineDust listRef={listRef} />
        {timeline.map((entry) => (
          // Phones: ring on the left, text beside it. Wider: ring on the page's centre line.
          <li
            key={entry.id}
            className="grid grid-cols-[5.5rem_1fr] items-center gap-x-6 sm:grid-cols-[9rem_1fr] sm:gap-x-12 md:grid-cols-[1fr_9rem_1fr] md:gap-x-10 lg:gap-x-14"
          >
            <div
              data-ring
              data-current={entry.current ?? false}
              className="relative row-span-2 grid aspect-square place-items-center text-center md:col-start-2 md:row-span-1 md:row-start-1"
            >
              <span
                className={cn(
                  "font-display leading-[0.95] italic",
                  entry.current
                    ? "text-3xl text-season-ink sm:text-5xl"
                    : "text-xl text-muted-foreground sm:text-3xl"
                )}
              >
                {entry.label.map((line) => (
                  <span key={line} className="block">{line}</span>
                ))}
              </span>
            </div>

            <FadeIn yOffset={12} className="self-end md:col-start-1 md:row-start-1 md:self-center md:text-right">
              <h3 className="text-xl leading-snug font-semibold sm:text-2xl">{entry.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{entry.place}</p>
            </FadeIn>

            <FadeIn yOffset={12} className="self-start md:col-start-3 md:row-start-1 md:self-center">
              <p className={cn("text-sm sm:text-base md:text-lg", entry.current ? "font-medium text-season-ink" : "text-muted-foreground")}>
                {entry.period}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-foreground/85 sm:text-base md:mt-1.5">{entry.detail}</p>
            </FadeIn>
          </li>
        ))}
      </ol>
    </section>
  );
}
