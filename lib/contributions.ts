/** The year turns over at midnight here, not at midnight UTC. */
const TIME_ZONE = "Asia/Kolkata";
const UTC_OFFSET = "+05:30";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  /** 0 is Sunday. */
  weekday: number;
  /** Later this year: drawn as an empty cell, never counted. */
  future: boolean;
}

export interface ContributionYear {
  year: number;
  totalContributions: number;
  weeks: { days: ContributionDay[] }[];
}

/** Contributions per day, keyed by YYYY-MM-DD. */
export type DayCounts = Record<string, number>;

/** en-CA formats as YYYY-MM-DD. */
const getToday = (now: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);

/** The current year and the one before it, newest first. */
export function getVisibleYears(now = new Date()): [number, number] {
  const year = Number(getToday(now).slice(0, 4));
  return [year, year - 1];
}

export function getYearRange(year: number) {
  return {
    from: new Date(`${year}-01-01T00:00:00${UTC_OFFSET}`).toISOString(),
    to: new Date(`${year}-12-31T23:59:59${UTC_OFFSET}`).toISOString(),
  };
}

function getLevel(count: number): ContributionDay["level"] {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

function buildYear(year: number, counts: DayCounts, today: string): ContributionYear {
  const weeks: ContributionYear["weeks"] = [];
  let totalContributions = 0;

  for (let time = Date.UTC(year, 0, 1); time < Date.UTC(year + 1, 0, 1); time += DAY_MS) {
    const day = new Date(time);
    const date = day.toISOString().slice(0, 10);
    const weekday = day.getUTCDay();
    const count = counts[date] ?? 0;

    if (weekday === 0 || weeks.length === 0) weeks.push({ days: [] });
    weeks[weeks.length - 1].days.push({
      date,
      count,
      level: getLevel(count),
      weekday,
      future: date > today,
    });
    totalContributions += count;
  }

  return { year, totalContributions, weeks };
}

/** Full January to December calendars. Built per request, so a new year starts empty on its own. */
export function buildContributionYears(counts: DayCounts, now = new Date()): ContributionYear[] {
  const today = getToday(now);
  return getVisibleYears(now).map((year) => buildYear(year, counts, today));
}
