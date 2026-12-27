"use client";

import Image from "next/image";
import { useRef, type PointerEvent } from "react";
import { ArrowUpRight } from "lucide-react";
import { motion, useScroll, useSpring, type MotionStyle } from "motion/react";
import { FaGithub } from "react-icons/fa";
import { FadeIn } from "@/components/ui/fade-in";
import { SectionHeading } from "@/components/ui/section-heading";
import { projects, type Project } from "@/lib/data";
import { cn } from "@/lib/utils";
import posthog from "posthog-js";
import styles from "./projects.module.css";

const MAX_TILT = 5;

function openedLive(project: Project) {
  posthog.capture("project_live_link_clicked", { project_title: project.title });
}

/** The screenshot swings flat as it scrolls in, then leans toward the cursor. */
function ProjectShot({ project, flipped }: { project: Project; flipped: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center 0.6"] });
  const open = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });

  const handleMove = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;
    const shot = event.currentTarget;
    const { left, top, width, height } = shot.getBoundingClientRect();
    const x = (event.clientX - left) / width;
    const y = (event.clientY - top) / height;
    shot.style.setProperty("--x", `${x * 100}%`);
    shot.style.setProperty("--y", `${y * 100}%`);
    shot.style.setProperty("--lean-x", `${(0.5 - y) * MAX_TILT * 2}deg`);
    shot.style.setProperty("--lean-y", `${(x - 0.5) * MAX_TILT * 2}deg`);
  };

  const handleLeave = (event: PointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--lean-x", "0deg");
    event.currentTarget.style.setProperty("--lean-y", "0deg");
  };

  const picture = (
    <>
      <span className={styles.screen}>
        <Image
          src={project.thumbnail}
          alt={`${project.title} interface`}
          fill
          className="object-cover object-top"
          sizes="(min-width: 1120px) 600px, (min-width: 768px) 56vw, 100vw"
        />
      </span>
      {project.liveUrl && (
        <span aria-hidden="true" className={styles.badge}>
          <span>
            Visit <ArrowUpRight className="size-4" />
          </span>
        </span>
      )}
    </>
  );

  return (
    <div ref={ref} className={cn(styles.stage, flipped && "md:order-2")}>
      <motion.div
        className={styles.swing}
        data-flipped={flipped}
        style={{ "--open": open } as unknown as MotionStyle}
      >
        {project.liveUrl ? (
          // The labelled "Visit Live" link covers keyboards, so this one is mouse and touch only.
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            onClick={() => openedLive(project)}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            className={styles.shot}
          >
            {picture}
          </a>
        ) : (
          <div className={styles.shot}>{picture}</div>
        )}
      </motion.div>
    </div>
  );
}

export function Projects() {
  return (
    <section id="projects" className="portfolio-section">
      <SectionHeading title="Selected Work">
        A collection of my recent projects ranging from AI agents to real-time high-concurrency systems.
      </SectionHeading>

      <div className="mt-10 space-y-16 md:mt-16 md:space-y-24 lg:space-y-28">
        {projects.map((project, index) => {
          const flipped = index % 2 === 1;
          return (
            <article
              key={project.title}
              className={cn(
                "grid items-center gap-7 md:gap-10 lg:gap-14",
                flipped ? "md:grid-cols-[5fr_7fr]" : "md:grid-cols-[7fr_5fr]"
              )}
            >
              <ProjectShot project={project} flipped={flipped} />

              <div className="min-w-0">
                <FadeIn yOffset={16}>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <h3 className="text-2xl font-semibold lg:text-[2rem]">{project.title}</h3>
                    <span className="meta-label inline-flex items-center gap-2 capitalize">
                      <span className={project.status === "live" ? "size-1.5 rounded-full bg-emerald-500" : "size-1.5 rounded-full bg-amber-500"} />
                      {project.status.replace("-", " ")}
                    </span>
                  </div>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{project.description}</p>
                </FadeIn>

                <FadeIn yOffset={16} delay={90}>
                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {project.techStack.map((tech) => (
                      <li key={tech} className="tech-tag">{tech}</li>
                    ))}
                  </ul>
                </FadeIn>

                <FadeIn
                  yOffset={16}
                  delay={180}
                  className="mt-5 flex items-center gap-6 border-t border-border pt-2 text-sm font-medium"
                >
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit Live: ${project.title}`}
                      onClick={() => openedLive(project)}
                      className="group inline-flex min-h-11 items-center gap-2 hover:text-season-ink"
                    >
                      Visit Live
                      <ArrowUpRight className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                    </a>
                  )}
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Source Code: ${project.title}`}
                      onClick={() => posthog.capture("project_source_link_clicked", { project_title: project.title })}
                      className="inline-flex min-h-11 items-center gap-2 text-muted-foreground hover:text-foreground"
                    >
                      Source Code <FaGithub size={16} />
                    </a>
                  )}
                </FadeIn>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
