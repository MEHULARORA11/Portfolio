"use client";

import { Eye } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/lib/query-keys";

export function ViewCounter() {
  const { data: views, isPending: loading } = useQuery({
    queryKey: QUERY_KEYS.views,
    queryFn: async () => {
      // 1. Check sessionStorage — only increment on the FIRST load of this browser session
      const hasIncremented = sessionStorage.getItem("viewedThisSession");
      const incrParam = hasIncremented ? "false" : "true";

      // 2. Set it immediately so reloads never increment again
      sessionStorage.setItem("viewedThisSession", "true");

      // 3. Force fetch to bypass browser cache
      const res = await fetch(`/api/views?incr=${incrParam}`, {
        cache: "no-store",
      });

      if (!res.ok) throw new Error("Failed to fetch views");

      const data = await res.json();
      return data.views as number;
    },
    staleTime: 30 * 1000, // refetch every 30 seconds // by this we can set custum stale time , so it will ignore the one from query provider .
  });

  return (
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      <Eye className="size-4" />
      {loading ? "…" : views?.toLocaleString() ?? "—"} views
    </span>
  );
}
