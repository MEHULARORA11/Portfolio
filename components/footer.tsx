"use client";

import { useEffect, useState } from "react";
import { FadeIn } from "@/components/ui/fade-in";

export function Footer() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          timeZone: "Asia/Kolkata",
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        }) + " IST"
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="border-t border-border py-8">
      <FadeIn className="flex flex-col gap-5 text-[0.8125rem] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p>© {new Date().getFullYear()} Mehul Arora. All rights reserved.</p>
          <p>Designed and built with Next.js</p>
        </div>
        <div className="flex items-center gap-3 sm:block sm:space-y-1 sm:text-right">
          <p>Local Time</p>
          <p className="font-mono text-sm text-foreground tabular-nums">{time || "…"}</p>
        </div>
      </FadeIn>
    </footer>
  );
}
