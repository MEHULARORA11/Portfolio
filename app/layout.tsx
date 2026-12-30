import React from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import "./globals.css";
import { cn } from "@/lib/utils";
import { PROFILE_NAME, PROFILE_ROLE, PROFILE_TITLE } from "@/lib/profile";
import { ThemeProvider } from "@/features/providers/theme-provider";
import { QueryProvider } from "@/features/providers/query-provider";
import { SeasonProvider, SeasonalEffects } from "@/features/providers/season";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://www.mehularora.dev";
const description = `${PROFILE_ROLE} building production-grade web, mobile and AI applications, highly concurrent systems, and AI-driven agents.`;

const OG_VERSION = (
  process.env.RENDER_GIT_COMMIT ?? process.env.VERCEL_GIT_COMMIT_SHA
)?.slice(0, 12) ?? "local";
const ogImage = {
  url: `/og?v=${OG_VERSION}`,
  width: 1200,
  height: 630,
  alt: `${PROFILE_NAME}, ${PROFILE_ROLE}, next to a black and white portrait`,
  type: "image/png",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: PROFILE_TITLE,
  icons: {
    icon: { url: "/mehul-arora-m.png", type: "image/png", sizes: "64x64" },
    shortcut: "/mehul-arora-m.png",
    apple: { url: "/apple-touch-icon.png", type: "image/png", sizes: "180x180" },
  },
  description: `${description} Based in Faridabad, India.`,
  keywords: ["Mehul Arora", PROFILE_ROLE, "MERN", "Next.js", "Backend Engineer"],
  authors: [{ name: "Mehul Arora", url: SITE_URL }],
  creator: "Mehul Arora",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: PROFILE_TITLE,
    description,
    url: "/",
    siteName: "Mehul Arora",
    type: "website",
    locale: "en_US",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: PROFILE_TITLE,
    description,
    creator: "@MehulArora121",
    images: [ogImage],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full antialiased", geist.variable, geistMono.variable, instrument.variable)}
    >
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <ScrollProgress />
        <SeasonProvider>
          <div className="pointer-events-none fixed inset-0 opacity-45 [mask-image:linear-gradient(to_right,black,transparent_40%,transparent_60%,black)]">
            <SeasonalEffects />
          </div>
          <QueryProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="dark"
              enableSystem
              disableTransitionOnChange
            >
              {children}
            </ThemeProvider>
          </QueryProvider>
        </SeasonProvider>
      </body>
    </html>
  );
}
