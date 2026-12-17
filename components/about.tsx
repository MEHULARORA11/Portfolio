"use client";

import { ArrowUpRight } from "lucide-react";
import { FadeIn } from "@/components/ui/fade-in";
import { WorkspaceIllustration } from "@/components/ui/workspace-illustration";
import { projects } from "@/lib/data";

function ProjectLink({ name }: { name: string }) {
  const project = projects.find(({ title }) => title === name);
  if (!project?.liveUrl) return <strong>{name}</strong>;

  return (
    <a
      href={project.liveUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group link-underline whitespace-nowrap font-medium text-foreground hover:text-season-ink"
    >
      {name}
      <ArrowUpRight
        aria-hidden="true"
        className="ml-0.5 inline size-3.5 align-baseline text-season-ink motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
      />
    </a>
  );
}

export function About() {
  return (
    <section id="about" className="portfolio-section grid items-center gap-8 md:grid-cols-[1.12fr_1fr] lg:gap-12">
      <FadeIn>
        <h2 className="section-title">About Me</h2>
        <p className="mt-5 text-2xl leading-[1.35] font-medium tracking-[-0.035em] text-pretty lg:text-[1.75rem]">
          I’m a full stack AI engineer based in{" "}
          <span className="display-accent text-[1.24em] whitespace-nowrap">Faridabad, India.</span>
        </p>
        <div className="mt-5 space-y-4 text-base leading-[1.75] text-muted-foreground lg:text-[1.0625rem]">
          <p>
            I like working on both sides of a conversation, from the React
            interface where you ask a question to the Node.js services that
            stream the answer back.
          </p>
          <p>
            I built <ProjectLink name="QuarkAI" /> to save replies as they arrive
            so a dropped connection won’t erase them. With <ProjectLink name="Arbiter" />,
            I explored what happens when five AI models answer the same question.
          </p>
          <p>
            Outside of coding, I play video games, study system design, and make{" "}
            <a href="#videos" className="link-underline font-medium text-foreground hover:text-season-ink">
              YouTube videos
            </a>{" "}
            about how I build my projects.
          </p>
        </div>
      </FadeIn>
      <FadeIn delay={100} yOffset={12} className="mx-auto w-full max-w-[29rem] md:max-w-none">
        <WorkspaceIllustration />
      </FadeIn>
    </section>
  );
}
