"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { FadeIn } from "@/components/ui/fade-in";
import { useMutation } from "@tanstack/react-query";
import { MUTATION_KEYS } from "@/lib/query-keys";
import SocialFlipButton from "@/components/ui/social-flip-button";
import posthog from "posthog-js";

export function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const mutation = useMutation({
    mutationKey: MUTATION_KEYS.contactForm,
    mutationFn: async (data: { name: string; email: string; message: string }) => {
      const res = await fetch("/api/post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to send message");
      return res.json();
    },
    onSuccess: () => {
      posthog.capture("contact_form_submitted");
      setName("");
      setEmail("");
      setMessage("");
      setTimeout(() => mutation.reset(), 4000);
    },
    onError: () => {
      setTimeout(() => mutation.reset(), 4000);
    },
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    mutation.mutate({ name, email, message });
  }

  const isPending = mutation.isPending;
  const isSuccess = mutation.isSuccess;
  const isError = mutation.isError;

  return (
    <section id="contact" className="portfolio-section grid gap-10 md:grid-cols-2 md:gap-10 lg:gap-14">
      <FadeIn className="@container flex flex-col justify-between gap-8">
        <div>
          <h2 className="text-[clamp(2rem,14.6cqi,4.75rem)] leading-[1.06] font-semibold tracking-[-0.055em]">
            Let’s build <br />
            <span className="display-accent text-[1.2em]">something great.</span>
          </h2>
          <p className="section-intro mt-6 max-w-none lg:text-lg lg:leading-relaxed">
            Whether you have a massive system to scale, or an AI agent to architect, I’m ready to help.
          </p>
        </div>
        <div className="border-t border-border pt-6">
          <p className="flex items-center gap-2.5 text-sm font-medium lg:text-base">
            <span className="size-2 rounded-full bg-emerald-500 ring-4 ring-emerald-500/10 dark:bg-emerald-400" />
            Currently accepting new projects
          </p>
          <SocialFlipButton className="-mx-2.5 mt-5 w-auto max-w-none" />
        </div>
      </FadeIn>

      <FadeIn delay={100}>
        <form
          onSubmit={handleSubmit}
          className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-7 lg:p-8"
        >
          <label className="grid gap-2 text-sm font-medium" htmlFor="name">
            Name
            <input
              id="name"
              type="text"
              autoComplete="name"
              placeholder="John Doe"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={isPending}
              className="contact-field"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium" htmlFor="email">
            Email
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="john@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isPending}
              className="contact-field"
            />
          </label>

          <label className="grid gap-2 text-sm font-medium" htmlFor="message">
            Message
            <textarea
              id="message"
              placeholder="Tell me about your vision..."
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={isPending}
              className="contact-field min-h-28 resize-y"
            />
          </label>

          <button
            type="submit"
            disabled={isPending || isSuccess}
            className="mt-1 flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition-colors hover:bg-season-ink disabled:opacity-60"
          >
            <span aria-live="polite">{isPending ? "Sending..." : isSuccess ? "Sent Successfully!" : "Send Message"}</span>
            {!isPending && !isSuccess && <ArrowRight className="size-4" />}
          </button>

          {isError && (
            <p role="alert" className="text-center text-sm font-medium text-destructive">
              Couldn’t send your message. Please try again.
            </p>
          )}
        </form>
      </FadeIn>
    </section>
  );
}
