"use client";

import Image from "next/image";
import { Play, X } from "lucide-react";
import { FadeIn } from "@/components/ui/fade-in";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { youtubeVideos } from "@/lib/data";
import posthog from "posthog-js";

export function Videos() {
  return (
    <section id="videos" className="portfolio-section">
      <FadeIn>
        <h2 className="section-title">Videos</h2>
        <p className="section-intro">
          I occasionally share deep dives into software engineering, architecture, and building AI agents.
        </p>
      </FadeIn>

      <div className="mt-8 grid gap-10 md:mt-10">
        {youtubeVideos.map((video, idx) => (
          <FadeIn key={video.id} delay={idx * 100} className="group relative grid items-center gap-5 md:grid-cols-2 md:gap-8">
            <div className="relative aspect-[3/2] overflow-hidden rounded-2xl border border-border bg-muted">
              <Image
                src={video.thumbnail}
                alt={video.title}
                fill
                sizes="(min-width: 1120px) 504px, (min-width: 768px) 46vw, 100vw"
                className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.025]"
              />
              <span className="absolute right-3 bottom-3 rounded-md bg-black/80 px-2 py-1 font-mono text-xs text-white">
                {video.duration}
              </span>
              <span className="absolute bottom-3 left-3 grid size-11 place-items-center rounded-full bg-white text-black shadow-sm transition-colors group-hover:bg-season-accent">
                <Play className="ml-0.5 size-4" fill="currentColor" />
              </span>
            </div>

            <div>
              <Dialog>
                <h3 className="text-2xl leading-tight font-semibold">
                  <DialogTrigger
                    onClick={() => posthog.capture("video_opened", { video_id: video.id })}
                    className="text-left tracking-tight after:absolute after:inset-0 after:rounded-2xl hover:text-season-ink focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-season-ink"
                  >
                    {video.title}
                  </DialogTrigger>
                </h3>
                <DialogContent
                  showCloseButton={false}
                  className="aspect-video max-h-[85dvh] overflow-hidden rounded-xl bg-black p-0 sm:max-w-5xl"
                >
                  <DialogTitle className="sr-only">{video.title}</DialogTitle>
                  <DialogClose
                    aria-label="Close video"
                    className="absolute top-2 right-2 z-10 grid size-10 place-items-center rounded-full bg-black/70 text-white hover:bg-black"
                  >
                    <X className="size-5" />
                  </DialogClose>
                  <iframe
                    src={`${video.videoUrl}?autoplay=1`}
                    title="YouTube video player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="size-full border-0"
                  />
                </DialogContent>
              </Dialog>

              <p className="mt-3 leading-relaxed text-muted-foreground">{video.description}</p>
              <div className="mt-5 flex flex-wrap gap-x-3 gap-y-2">
                {video.tags.slice(0, 3).map((tag) => (
                  <span key={tag} className="meta-label">#{tag}</span>
                ))}
              </div>
            </div>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
