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
import type { ContributionDay, ContributionYear } from "@/lib/contributions";

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CELL_SIZE = 13;
const CELL_GAP = 3;
const CELL_RADIUS = 3;
const DAY_COL_WIDTH = 32;
const REFRESH_INTERVAL = 10 * 60 * 1000;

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
    weekday: "short", month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
  });
}

export function GitHubGraph() {
  const [tooltip, setTooltip] = useState<ContributionDay | null>(null);
  // null follows the current year, so an open tab moves on by itself at New Year.
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const { data: years, isPending: loading } = useQuery<ContributionYear[]>({
    queryKey: QUERY_KEYS.githubContributions,
    queryFn: async () => {
      const res = await fetch("/api/github-contributions");
      if (!res.ok) throw new Error("Failed to fetch");
      const d = await res.json();
      if (d.error || !d.years?.length) throw new Error("Invalid data");
      return d.years;
    },
    refetchInterval: REFRESH_INTERVAL,
  });

  const data = years?.find(({ year }) => year === selectedYear) ?? years?.[0];
  const shownYear = data?.year;
  const isCurrentYear = data === years?.[0];

  // Days that have happened, oldest first.
  const pastDays = useMemo(
    () => data?.weeks.flatMap((week) => week.days).filter((day) => !day.future) ?? [],
    [data]
  );
  const currentWeekIdx = isCurrentYear
    ? data?.weeks.findLastIndex((week) => !week.days[0].future) ?? 0
    : 0;

  // On narrow screens, bring this week into view. A finished year opens at January.
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || shownYear === undefined) return;
    const weekX = DAY_COL_WIDTH + CELL_GAP + currentWeekIdx * (CELL_SIZE + CELL_GAP);
    container.scrollLeft = weekX - container.clientWidth / 2;
  }, [shownYear, currentWeekIdx]);

  const currentStreak = useMemo(() => {
    let streak = 0;
    for (let i = pastDays.length - 1; i >= 0 && pastDays[i].count > 0; i--) streak++;
    return streak;
  }, [pastDays]);

  const bestStreak = useMemo(() => {
    let best = 0, current = 0;
    for (const day of pastDays) {
      if (day.count > 0) { current++; if (current > best) best = current; }
      else current = 0;
    }
    return best;
  }, [pastDays]);

  // Each month is labelled above the week that holds its 1st.
  const monthHeaders = useMemo(
    () =>
      data?.weeks.map((week) => {
        const first = week.days.find((day) => day.date.endsWith("-01"));
        return first ? MONTH_NAMES[Number(first.date.slice(5, 7)) - 1] : "";
      }) ?? [],
    [data]
  );

  if (loading) {
    return (
      <section className="portfolio-section" aria-busy="true" aria-label="Loading GitHub activity">
        <SectionHeading title="GitHub Activity" />
        <Skeleton className="mx-auto mt-4 h-6 w-full max-w-xl" />
        <Skeleton className="mt-10 h-84 w-full rounded-2xl" />
      </section>
    );
  }

  if (!years || !data) {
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
        {data.totalContributions.toLocaleString()} contributions in {data.year} across open-source and personal projects.
      </SectionHeading>

      <FadeIn delay={100} className="mt-8 overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 md:mt-10">
        <dl className="mb-4 grid grid-cols-[auto_auto_auto] justify-between gap-1 border-b border-border pb-5 sm:flex sm:justify-start sm:gap-12">
          {[
            ["Contributions", data.totalContributions.toLocaleString()],
            isCurrentYear
              ? ["Current streak", currentStreak]
              : ["Active days", pastDays.filter((day) => day.count > 0).length],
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

        <div className="flex flex-col-reverse gap-4 sm:flex-row sm:gap-5">
          {/* Grid */}
          <div
            ref={scrollContainerRef}
            role="region"
            aria-label={`Daily GitHub contributions in ${data.year}`}
            tabIndex={0}
            className="relative min-w-0 flex-1 overflow-x-auto rounded-sm pb-3"
          >
            <div className="flex justify-start">
              <div>
                {/* Month labels */}
                <div className="flex mb-1" style={{ paddingLeft: DAY_COL_WIDTH + CELL_GAP }}>
                  {monthHeaders.map((monthName, weekIdx) => (
                    <div
                      key={weekIdx}
                      style={{ width: CELL_SIZE, marginRight: CELL_GAP, flexShrink: 0 }}
                      className="text-[11px] font-mono text-muted-foreground overflow-visible whitespace-nowrap"
                    >
                      {monthName}
                    </div>
                  ))}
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
                      key={`${data.year}-${weekIdx}`}
                      className="flex flex-col"
                      // A year rarely starts on a Sunday: push its first week down to the right weekday.
                      style={{ gap: CELL_GAP, paddingTop: 1 + week.days[0].weekday * (CELL_SIZE + CELL_GAP) }}
                      initial={shouldReduceMotion ? false : { opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.3,
                        delay: shouldReduceMotion ? 0 : Math.min(weekIdx * 0.006, 0.3),
                      }}
                    >
                      {week.days.map((day) => day.future ? (
                        <div
                          key={day.date}
                          style={{ ...getCellStyle(0), width: CELL_SIZE, height: CELL_SIZE, borderRadius: CELL_RADIUS }}
                        />
                      ) : (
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

          {/* Years */}
          <div role="group" aria-label="Contribution year" className="flex shrink-0 gap-1 sm:w-16 sm:flex-col">
            {years.map(({ year }, index) => (
              <button
                key={year}
                type="button"
                aria-pressed={year === data.year}
                onClick={() => {
                  setSelectedYear(index === 0 ? null : year);
                  setTooltip(null);
                }}
                className="inline-flex h-9 items-center justify-center rounded-lg px-3.5 text-sm font-medium tabular-nums text-muted-foreground transition-colors hover:bg-muted hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {year}
              </button>
            ))}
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
