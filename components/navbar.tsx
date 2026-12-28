"use client";

import Link from "next/link";
import Image from "next/image";
import { useTheme } from "next-themes";
import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun, Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { NAV_ROLE, PROFILE_NAME, PROFILE_TITLE } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { useActiveSection } from "@/hooks/use-active-section";
import { SpotlightNavbar } from "@/components/ui/spotlight-navbar";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Videos", href: "#videos" },
  { label: "Timeline", href: "#timeline" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];
const sectionIds = navLinks.map(({ href }) => href.slice(1));

export function Navbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const requestedTheme = useRef<"dark" | "light" | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const activeSection = useActiveSection(sectionIds);

  const toggleTheme = async (event: MouseEvent<HTMLButtonElement>) => {
    const pending = requestedTheme.current;
    const next = (pending ?? resolvedTheme) === "dark" ? "light" : "dark";
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }

    // Coalesce repeat clicks instead of cutting an in-flight reveal short.
    requestedTheme.current = next;
    if (pending) return;

    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    const root = document.documentElement;
    const origin = `${left + width / 2}px ${top + height / 2}px`;

    try {
      let applied = resolvedTheme;
      while (applied !== requestedTheme.current) {
        const target = requestedTheme.current;
        await document.startViewTransition(() => {
          root.style.setProperty("--theme-origin", origin);
          root.dataset.themeSwitch = "";
          // Commit the new colors behind the snapshot before the reveal begins.
          flushSync(() => setTheme(target));
        }).finished;
        delete root.dataset.themeSwitch;
        applied = target;
      }
    } finally {
      requestedTheme.current = null;
      delete root.dataset.themeSwitch;
      root.style.removeProperty("--theme-origin");
    }
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.getElementById(href.slice(1));
    if (element) {
      element.scrollIntoView();
      window.history.pushState(null, "", href);
    }
  };

  return (
    <header
      className="fixed inset-x-0 top-0 z-50 border-b border-border/75 bg-background/90 backdrop-blur-xl"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setMobileMenuOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && mobileMenuOpen) {
          setMobileMenuOpen(false);
          document.getElementById("menu-toggle")?.focus();
        }
      }}
    >
      <div className="page-width flex h-16 items-center justify-between md:h-18">
        <Link
          href="/"
          aria-label={`${PROFILE_TITLE} — Home`}
          className="inline-flex h-11 shrink-0 items-center gap-2.5 rounded-md"
          onClick={(e) => {
            if (window.location.pathname === "/") {
              e.preventDefault();
              window.scrollTo({ top: 0 });
              window.history.pushState(null, "", "/");
              setMobileMenuOpen(false);
            }
          }}
        >
          <Image src="/icon.svg" width={36} height={36} alt="" loading="eager" unoptimized />
          <span className="flex flex-col gap-0.5">
            <span className="text-[0.9375rem] leading-5 font-semibold tracking-tight">
              {PROFILE_NAME}<span className="text-season-ink">.</span>
            </span>
            <span className="text-xs leading-4 text-muted-foreground">{NAV_ROLE}</span>
          </span>
        </Link>

        <SpotlightNavbar items={navLinks} className="hidden lg:flex" />

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            title="Toggle theme"
            className="theme-toggle inline-flex size-10 items-center justify-center rounded-full text-foreground hover:bg-muted motion-safe:transition-transform motion-safe:active:scale-90 md:border md:border-border"
          >
            <Sun size={18} className="hidden dark:block" />
            <Moon size={18} className="dark:hidden" />
          </button>
          <button
            type="button"
            id="menu-toggle"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="-mr-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-muted lg:hidden"
          >
            {mobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-border bg-background py-3 shadow-lg lg:hidden"
          >
            <div className="page-width">
              {navLinks.map((link) => {
                const active = activeSection === link.href.slice(1);
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    aria-current={active ? "location" : undefined}
                    className={cn(
                      "flex items-center rounded-lg px-4 py-3 text-base font-medium hover:bg-muted",
                      active ? "bg-muted text-season-ink" : "text-muted-foreground"
                    )}
                  >
                    {link.label}
                  </a>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
