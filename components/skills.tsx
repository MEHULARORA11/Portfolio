"use client";

import { useState } from "react";
import {
  Activity, Bot, Brain, Cloud, Database, DatabaseZap, Key, List,
  Orbit, PanelsTopLeft, Pin, Rocket, Server, Wand2, Zap,
} from "lucide-react";
import {
  SiCloudflare, SiDocker, SiDrizzle, SiExpress, SiGit, SiGithub,
  SiLangchain, SiMongodb, SiMongoose, SiNextdotjs, SiNodedotjs,
  SiPostgresql, SiPosthog, SiPrisma, SiQdrant, SiReact, SiReactquery,
  SiRedis, SiSocketdotio, SiTailwindcss, SiTypescript, SiVercel, SiZod,
} from "react-icons/si";
import { FadeIn } from "@/components/ui/fade-in";
import { SectionHeading } from "@/components/ui/section-heading";
import { SolarSystem } from "@/components/ui/solar-system";
import { cn } from "@/lib/utils";

const groups = [
  {
    name: "AI & backend",
    Icon: Server,
    speed: 30,
    items: [
      { id: "openai", label: "OpenAI SDK", color: "#ffffff", svg: <Bot /> },
      { id: "vercelai", label: "Vercel AI SDK", color: "#ffffff", svg: <Wand2 /> },
      { id: "langchain", label: "LangChain", color: "#ffffff", svg: <SiLangchain /> },
      { id: "aiengineer", label: "AI agents", color: "#a855f7", svg: <Brain /> },
      { id: "nodejs", label: "Node.js", color: "#339933", svg: <SiNodedotjs /> },
      { id: "express", label: "Express", color: "#ffffff", svg: <SiExpress /> },
      { id: "websockets", label: "WebSockets", color: "#ffffff", svg: <SiSocketdotio /> },
      { id: "better-auth", label: "Better Auth", color: "#6366f1", svg: <Key /> },
    ],
  },
  {
    name: "Frontend",
    Icon: PanelsTopLeft,
    speed: 42,
    items: [
      { id: "typescript", label: "TypeScript", color: "#3178C6", svg: <SiTypescript /> },
      { id: "react", label: "React", color: "#61DAFB", svg: <SiReact /> },
      { id: "nextjs", label: "Next.js", color: "#ffffff", svg: <SiNextdotjs /> },
      { id: "tailwind", label: "Tailwind CSS", color: "#06B6D4", svg: <SiTailwindcss /> },
      { id: "tanstack", label: "TanStack Query", color: "#FF4154", svg: <SiReactquery /> },
      { id: "zustand", label: "Zustand", color: "#8b5cf6", svg: <Zap /> },
      { id: "zod", label: "Zod", color: "#3E67B1", svg: <SiZod /> },
      { id: "posthog", label: "PostHog", color: "#F54E00", svg: <SiPosthog /> },
    ],
  },
  {
    name: "Data & storage",
    Icon: Database,
    speed: 55,
    items: [
      { id: "postgresql", label: "PostgreSQL", color: "#4169E1", svg: <SiPostgresql /> },
      { id: "mongodb", label: "MongoDB", color: "#47A248", svg: <SiMongodb /> },
      { id: "redis", label: "Redis", color: "#DC382D", svg: <SiRedis /> },
      { id: "prisma", label: "Prisma", color: "#ffffff", svg: <SiPrisma /> },
      { id: "drizzle", label: "Drizzle ORM", color: "#AAD32D", svg: <SiDrizzle /> },
      { id: "mongoose", label: "Mongoose", color: "#bd2828", svg: <SiMongoose /> },
      { id: "qdrant", label: "Qdrant", color: "#DC143C", svg: <SiQdrant /> },
      { id: "pinecone", label: "Pinecone", color: "#00A98E", svg: <Pin /> },
    ],
  },
  {
    name: "Cloud & tooling",
    Icon: Cloud,
    speed: 68,
    items: [
      { id: "docker", label: "Docker", color: "#2496ED", svg: <SiDocker /> },
      { id: "vercel", label: "Vercel", color: "#ffffff", svg: <SiVercel /> },
      { id: "cloudflare-r2", label: "Cloudflare R2", color: "#F38020", svg: <SiCloudflare /> },
      { id: "git", label: "Git", color: "#F05032", svg: <SiGit /> },
      { id: "octokit", label: "Octokit", color: "#ffffff", svg: <SiGithub /> },
      { id: "bullmq", label: "BullMQ", color: "#FF4154", svg: <DatabaseZap /> },
      { id: "inngest", label: "Inngest", color: "#ffffff", svg: <Activity /> },
      { id: "cicd", label: "CI/CD pipelines", color: "#E91E63", svg: <Rocket /> },
    ],
  },
];

// Leave space for two-line labels as adjacent rings pass each other.
const orbits = groups.map(({ name, items, speed }, index) => {
  const radiusPx = 120 + index * 98;
  return { id: name, name, items, speed, radiusPx, radiusClass: `${radiusPx}px` };
});

const views = [
  { label: "List", Icon: List },
  { label: "Orbit", Icon: Orbit },
] as const;

export function Skills() {
  const [view, setView] = useState<(typeof views)[number]["label"]>("Orbit");

  return (
    <section id="skills" className="portfolio-section">
      <SectionHeading title="Skills" size="display" />

      {/* Below the title, in the right corner the orbit leaves free. */}
      <FadeIn className="flex justify-end lg:mt-6">
        <div
          role="group"
          aria-label="Skills view"
          className="hidden gap-1 rounded-xl border border-border bg-muted/50 p-1 lg:motion-safe:flex"
        >
          {views.map(({ label, Icon }) => (
            <button
              key={label}
              type="button"
              aria-label={label + " view"}
              aria-pressed={view === label}
              onClick={() => setView(label)}
              className="inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm aria-pressed:ring-1 aria-pressed:ring-border"
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </FadeIn>

      <div
        className={cn(
          "mt-8 grid gap-8 md:grid-cols-2 lg:mt-10 lg:grid-cols-4 lg:gap-10",
          view === "Orbit" && "lg:motion-safe:hidden"
        )}
      >
        {groups.map(({ name, Icon, items }, index) => (
          <FadeIn key={name} delay={index * 50} yOffset={12}>
            <h3 className="mb-4 flex items-center gap-2.5 border-b border-border pb-3.5 text-lg font-semibold tracking-tight lg:mb-5">
              <Icon size={19} className="text-season-ink" aria-hidden="true" />
              {name}
            </h3>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-4 lg:grid-cols-1 lg:gap-y-5">
              {items.map(({ id, label, color, svg }) => (
                <li key={id} className="flex items-center gap-2 text-sm font-medium text-foreground/85 min-[370px]:gap-2.5 lg:gap-3 lg:text-[0.9375rem]">
                  <span
                    aria-hidden="true"
                    className="grid size-4 shrink-0 place-items-center sm:size-[1.125rem] [&>svg]:size-full"
                    style={{
                      color: color === "#ffffff"
                        ? "currentColor"
                        : `color-mix(in srgb, ${color} 78%, var(--foreground))`,
                    }}
                  >
                    {svg}
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </FadeIn>
        ))}
      </div>

      {view === "Orbit" && (
        <div className="hidden justify-center overflow-clip pb-3 lg:motion-safe:flex">
          <SolarSystem orbits={orbits} className="md:h-[928px] [&_.animate-custom-billboard_svg]:size-4" />
        </div>
      )}
    </section>
  );
}
