"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { FadeIn } from "@/components/ui/fade-in";
import { SectionHeading } from "@/components/ui/section-heading";
import { GITHUB_USERNAME } from "@/lib/data";
import { QUERY_KEYS } from "@/lib/query-keys";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CELL_SIZE = 15;
const CELL_GAP = 3;
const CELL_RADIUS = 3;
const DAY_COL_WIDTH = 32;

interface Day {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  weekday: number;
}

interface Week {
  days: Day[];
}

interface ContribData {
  totalContributions: number;
  weeks: Week[];
}

function getCellStyle(level: number): React.CSSProperties {
  switch (level) {
    case 1: return { background: "var(--contrib-1)" };
    case 2: return { background: "var(--contrib-2)" };
    case 3: return { background: "var(--contrib-3)" };
    case 4: return { background: "var(--contrib-4)" };
    default: return { background: "var(--contrib-0)" };
  }
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric",
  });
}

export function GitHubGraph() {
  const [tooltip, setTooltip] = useState<Day | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { data, isPending: loading, isError: error } = useQuery<ContribData>({
    queryKey: QUERY_KEYS.githubContributions,
    queryFn: async () => {
      const res = await fetch("/api/github-contributions");
      if (!res.ok) throw new Error("Failed to fetch");
      const d = await res.json();
      if (d.error || !d.weeks) throw new Error("Invalid data");
      return d;
    },
  });

  // Auto-scroll to the rightmost edge when data finishes loading
  useEffect(() => {
    if (data && scrollContainerRef.current) {
      // Small delay ensures the DOM has fully painted the flex items
      setTimeout(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollLeft = scrollContainerRef.current.scrollWidth;
        }
      }, 50);
    }
  }, [data]);

  const currentStreak = useMemo(() => {
    if (!data?.weeks) return 0;
    const allDays = data.weeks.flatMap((w) => w.days).reverse();
    let streak = 0;
    for (const day of allDays) {
      if (day.count > 0) streak++;
      else break;
    }
    return streak;
  }, [data]);

  const bestStreak = useMemo(() => {
    if (!data?.weeks) return 0;
    const allDays = data.weeks.flatMap((w) => w.days);
    let best = 0, current = 0;
    for (const day of allDays) {
      if (day.count > 0) { current++; if (current > best) best = current; }
      else current = 0;
    }
    return best;
  }, [data]);

  const monthHeaders = useMemo(() => {
    const headers: { weekIdx: number; monthName: string }[] = [];
    let lastMonth = -1;
    data?.weeks?.forEach((week, weekIdx) => {
      const firstDay = week.days?.[0];
      if (firstDay?.date) {
        const monthIdx = new Date(firstDay.date).getMonth();
        if (monthIdx !== lastMonth) {
          headers.push({ weekIdx, monthName: MONTH_NAMES[monthIdx] });
          lastMonth = monthIdx;
        }
      }
    });
    // Remove the first header if it matches the last header's month (the 1-year wrap around bug)
    if (headers.length > 1 && headers[0].monthName === headers[headers.length - 1].monthName) {
      headers.shift();
    }

    return headers;
  }, [data]);

  if (loading) {
    return (
      <section className="portfolio-section" aria-busy="true" aria-label="Loading GitHub activity">
        <SectionHeading title="GitHub Activity" />
        <Skeleton className="mx-auto mt-4 h-6 w-full max-w-xl" />
        <Skeleton className="mt-10 h-84 w-full rounded-2xl" />
      </section>
    );
  }

  if (error || !data?.weeks?.length) {
    return (
      <section className="portfolio-section">
        <SectionHeading title="GitHub Activity" />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
          <p className="text-muted-foreground">Contribution data is currently unavailable.</p>
          <a
            href={`https://github.com/${GITHUB_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 text-sm font-medium hover:text-season-ink"
          >
            View GitHub <ExternalLink size={14} />
          </a>
        </div>
      </section>
    );
  }

  return (
    <section className="portfolio-section">
      <SectionHeading title="GitHub Activity">
        {data.totalContributions.toLocaleString()} contributions in the past year across open-source and personal projects.
      </SectionHeading>

      <FadeIn delay={100} className="mt-8 overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 md:mt-10">
        <dl className="mb-4 grid grid-cols-[auto_auto_auto] justify-between gap-1 border-b border-border pb-5 sm:flex sm:justify-start sm:gap-12">
          {[
            ["Contributions", data.totalContributions.toLocaleString()],
            ["Current streak", currentStreak],
            ["Best streak", bestStreak],
          ].map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse justify-end gap-1">
              <dt className="text-[0.6875rem] leading-snug text-muted-foreground min-[360px]:text-xs sm:text-sm">{label}</dt>
              <dd className="text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">{value}</dd>
            </div>
          ))}
        </dl>

        {/* Tooltip bar */}
        <div className="min-h-5 mb-3 flex items-center">
          {tooltip ? (
            <motion.span
              key={tooltip.date}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.12 }}
              className="inline-flex items-center gap-1.5 text-[11px] font-mono text-foreground"
            >
              <span className="font-semibold">
                {tooltip.count === 0 ? "No contributions" : `${tooltip.count} contribution${tooltip.count === 1 ? "" : "s"}`}
              </span>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{formatDate(tooltip.date)}</span>
            </motion.span>
          ) : (
            <span className="text-xs text-muted-foreground select-none">
              Select a day to see contributions
            </span>
          )}
        </div>

        {/* Grid */}
        <div
          ref={scrollContainerRef}
          role="region"
          aria-label="Daily GitHub contributions over the past year"
          tabIndex={0}
          className="w-full overflow-x-auto rounded-sm pb-3 motion-safe:scroll-smooth"
        >
          <div className="flex justify-start">
            <div>
              {/* Month labels */}
              <div className="flex mb-1" style={{ paddingLeft: DAY_COL_WIDTH + CELL_GAP }}>
                {data.weeks.map((_, weekIdx) => {
                  const header = monthHeaders.find((h) => h.weekIdx === weekIdx);
                  return (
                    <div
                      key={weekIdx}
                      style={{ width: CELL_SIZE, marginRight: CELL_GAP, flexShrink: 0 }}
                      className="text-[11px] font-mono text-muted-foreground overflow-visible whitespace-nowrap"
                    >
                      {header ? header.monthName : ""}
                    </div>
                  );
                })}
              </div>

              {/* Day labels + weeks */}
              <div className="flex items-start" style={{ gap: CELL_GAP }}>
                {/* Weekday labels */}
                <div
                  className="sticky left-0 z-10 flex shrink-0 flex-col bg-card"
                  style={{ gap: CELL_GAP, paddingTop: 1, width: DAY_COL_WIDTH }}
                >
                  {WEEKDAY_SHORT.map((label, idx) => (
                    <div
                      key={label}
                      className="font-mono text-[11px] text-muted-foreground flex items-center justify-end"
                      style={{ height: CELL_SIZE, paddingRight: 4, opacity: idx % 2 === 1 ? 1 : 0 }}
                    >
                      {label}
                    </div>
                  ))}
                </div>

                {/* Week columns */}
                {data.weeks.map((week, weekIdx) => (
                  <motion.div
                    key={weekIdx}
                    className="flex flex-col"
                    style={{ gap: CELL_GAP }}
                    initial={shouldReduceMotion ? false : { opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{
                      duration: 0.3,
                      delay: shouldReduceMotion ? 0 : Math.min(weekIdx * 0.006, 0.3),
                    }}
                  >
                    {week.days.map((day) => (
                      <div
                        key={day.date}
                        style={{
                          ...getCellStyle(day.level),
                          width: CELL_SIZE,
                          height: CELL_SIZE,
                          borderRadius: CELL_RADIUS,
                          cursor: "pointer",
                          flexShrink: 0,
                          transition: "transform 0.1s ease",
                        }}
                        onClick={() => setTooltip(day)}
                        onMouseEnter={(e) => {
                          (e.currentTarget as HTMLDivElement).style.transform = "scale(1.4)";
                          setTooltip(day);
                        }}
                        onMouseLeave={(e) => {
                          (e.currentTarget as HTMLDivElement).style.transform = "scale(1)";
                          setTooltip(null);
                        }}
                      />
                    ))}
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>Less</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span key={lvl} className="size-2.5 rounded-xs" style={getCellStyle(lvl)} />
            ))}
            <span>More</span>
          </div>
          <a
            href={`https://github.com/${GITHUB_USERNAME}`}
            target="_blank"
            rel="noopener noreferrer"
            className="meta-label inline-flex min-h-6 items-center gap-1.5 hover:text-foreground"
          >
            {GITHUB_USERNAME}
            <ExternalLink size={13} />
          </a>
        </div>
      </FadeIn>
    </section>
  );
}
