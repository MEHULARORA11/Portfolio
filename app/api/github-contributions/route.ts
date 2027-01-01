import { NextResponse } from "next/server";
import { redis } from "@/lib/backend/redis";
import {
  buildContributionYears,
  getVisibleYears,
  getYearRange,
  type DayCounts,
} from "@/lib/contributions";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate" };

const QUERY = `
  query($username: String!, $from: DateTime!, $to: DateTime!, $previousFrom: DateTime!, $previousTo: DateTime!) {
    user(login: $username) {
      current: contributionsCollection(from: $from, to: $to) { ...Calendar }
      previous: contributionsCollection(from: $previousFrom, to: $previousTo) { ...Calendar }
    }
  }
  fragment Calendar on ContributionsCollection {
    contributionCalendar {
      weeks {
        contributionDays {
          date
          contributionCount
        }
      }
    }
  }
`;

interface Collection {
  contributionCalendar: {
    weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
  };
}

interface GitHubResponse {
  data?: { user?: { current: Collection; previous: Collection } | null };
  errors?: { message: string }[];
}

const getMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

async function fetchDayCounts(username: string, token: string): Promise<DayCounts> {
  const [currentYear, previousYear] = getVisibleYears();
  const current = getYearRange(currentYear);
  const previous = getYearRange(previousYear);

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "Portfolio-App",
    },
    body: JSON.stringify({
      query: QUERY,
      variables: {
        username,
        from: current.from,
        to: current.to,
        previousFrom: previous.from,
        previousTo: previous.to,
      },
    }),
  });

  if (!response.ok) throw new Error(`GitHub API returned HTTP ${response.status}`);

  const result: GitHubResponse = await response.json();
  const user = result.data?.user;
  if (result.errors || !user) {
    throw new Error(result.errors?.[0]?.message || "Invalid data returned from GitHub API");
  }

  const counts: DayCounts = {};
  // The ranges can share the day around New Year, so keep each day only from its own year.
  for (const [year, collection] of [[currentYear, user.current], [previousYear, user.previous]] as const) {
    for (const week of collection.contributionCalendar.weeks) {
      for (const day of week.contributionDays) {
        if (day.contributionCount > 0 && day.date.startsWith(`${year}-`)) {
          counts[day.date] = day.contributionCount;
        }
      }
    }
  }
  return counts;
}

export async function GET() {
  const username = process.env.GITHUB_USERNAME || "MEHULARORA11";
  const token = process.env.GITHUB_TOKEN;
  // Only day counts are stored. The calendars are built from today's date on
  // every request, so neither cache can hold on to last year's graph.
  const cacheKey = `github:contributions:${username}:days`;
  const fallbackCacheKey = `${cacheKey}:fallback`;

  const readCache = async (key: string): Promise<DayCounts | null> => {
    try {
      const stored = await redis.get(key);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error("Redis error reading GitHub contributions:", getMessage(error));
      return null;
    }
  };

  const respond = (counts: DayCounts) =>
    NextResponse.json({ years: buildContributionYears(counts) }, { headers: NO_STORE });

  const cached = await readCache(cacheKey);
  if (cached) return respond(cached);

  try {
    if (!token) throw new Error("GITHUB_TOKEN environment variable is not configured.");
    const counts = await fetchDayCounts(username, token);

    try {
      await redis.set(cacheKey, JSON.stringify(counts), "EX", 30);
      await redis.set(fallbackCacheKey, JSON.stringify(counts));
    } catch (error) {
      console.error("Redis set error for GitHub contributions:", getMessage(error));
    }

    return respond(counts);
  } catch (error) {
    console.error("GitHub contributions fetch error:", getMessage(error));
    const fallback = await readCache(fallbackCacheKey);
    if (fallback) return respond(fallback);
    return NextResponse.json({ error: true, message: getMessage(error) }, { status: 500, headers: NO_STORE });
  }
}
