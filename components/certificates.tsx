"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { FadeIn } from "@/components/ui/fade-in";
import { certificates } from "@/lib/data";
import posthog from "posthog-js";

export function Certificates() {
  return (
    <section id="certificates" className="portfolio-section">
      <FadeIn>
        <h2 className="section-title">Certifications</h2>
        <p className="section-intro">
          Continuous learning and official recognitions from industry programs and hackathons.
        </p>
      </FadeIn>

      <div className="mt-8 grid gap-10 md:mt-10 md:grid-cols-3 md:gap-5 lg:gap-6">
        {certificates.map((cert, idx) => (
          <FadeIn
            key={cert.id}
            delay={idx * 80}
            className="group relative min-w-0 md:row-span-5 md:grid md:grid-rows-subgrid md:gap-y-0"
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-white transition-colors group-hover:border-season-ink">
              <Image
                src={cert.thumbnail}
                alt={cert.title}
                fill
                sizes="(min-width: 1120px) 331px, (min-width: 768px) 30vw, 100vw"
                className="object-contain"
              />
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="meta-label">{cert.date}</span>
              {cert.credentialLink && (
                <a
                  href={cert.credentialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => posthog.capture("certificate_credential_opened", { certificate_id: cert.id })}
                  className="text-muted-foreground after:absolute after:inset-0 after:rounded-xl hover:text-season-ink focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-season-ink"
                  aria-label={`View credential for ${cert.title}`}
                >
                  <ArrowUpRight className="size-5" />
                </a>
              )}
            </div>
            <h3 className="mt-1 text-xl font-semibold">{cert.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">Issued by {cert.issuer}</p>
            <ul className="mt-4 flex flex-wrap content-start items-start gap-1.5">
              {cert.tags.map((tag) => (
                <li key={tag} className="tech-tag">{tag}</li>
              ))}
            </ul>
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
