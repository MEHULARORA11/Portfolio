"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { FadeIn } from "@/components/ui/fade-in";
import { projects } from "@/lib/data";
import posthog from "posthog-js";

export function Projects() {
  return (
    <section id="projects" className="portfolio-section">
      <FadeIn>
        <h2 className="section-title">Selected Work</h2>
        <p className="section-intro">
          A collection of my recent projects ranging from AI agents to real-time high-concurrency systems.
        </p>
      </FadeIn>

      <div className="mt-8 grid gap-x-8 gap-y-12 md:mt-10 md:grid-cols-2 md:gap-y-0">
        {projects.map((project) => (
          <FadeIn
            key={project.title}
            delay={100}
            className="group flex min-w-0 flex-col md:row-span-5 md:grid md:grid-rows-subgrid md:nth-[n+3]:mt-12 lg:nth-[n+3]:mt-16"
          >
            <div className="relative aspect-video overflow-hidden rounded-2xl border border-border bg-muted transition-colors group-hover:border-season-ink/50">
              <Image
                src={project.thumbnail}
                alt={project.title}
                fill
                className="object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-[1.025]"
                sizes="(min-width: 1120px) 504px, (min-width: 768px) 46vw, 100vw"
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-2xl font-semibold">{project.title}</h3>
              <span className="meta-label inline-flex items-center gap-2 capitalize">
                <span className={project.status === "live" ? "size-1.5 rounded-full bg-emerald-500" : "size-1.5 rounded-full bg-amber-500"} />
                {project.status.replace("-", " ")}
              </span>
            </div>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              {project.description}
            </p>

            <ul className="mt-5 flex flex-wrap content-start items-start gap-1.5">
              {project.techStack.map((tech) => (
                <li key={tech} className="tech-tag">{tech}</li>
              ))}
            </ul>

            <div className="mt-5 flex items-center gap-6 border-t border-border pt-2 text-sm font-medium">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => posthog.capture("project_live_link_clicked", { project_title: project.title })}
                  className="inline-flex min-h-11 items-center gap-2 hover:text-season-ink"
                >
                  Visit Live <ArrowUpRight className="size-4" />
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => posthog.capture("project_source_link_clicked", { project_title: project.title })}
                  className="inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  Source Code <FaGithub size={16} />
                </a>
              )}
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
