import React from "react";
import type { Metadata } from "next";
import { Outfit, Geist_Mono } from "next/font/google";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ThemeProvider } from "@/features/providers/theme-provider";
import { QueryProvider } from "@/features/providers/query-provider";
import { SeasonProvider, SeasonalEffects } from "@/features/providers/season";



const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://www.mehularora.dev";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Mehul Arora — Full Stack Developer",
  description:
    "Full Stack Developer specializing in backend engineering, scalability, and modern web applications. B.Tech First Year, Faridabad, India.",
  keywords: ["Mehul Arora", "Full Stack Developer", "MERN", "Next.js", "Backend Engineer"],
  authors: [{ name: "Mehul Arora", url: SITE_URL }],
  creator: "Mehul Arora",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Mehul Arora — Full Stack Developer",
    description:
      "Full Stack Developer specializing in backend engineering, scalability, and modern web applications.",
    url: "/",
    siteName: "Mehul Arora",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Mehul Arora — Full Stack Developer",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mehul Arora — Full Stack Developer",
    description:
      "Full Stack Developer specializing in backend engineering, scalability, and modern web applications.",
    creator: "@MehulArora121",
    images: [
      {
        url: "/twitter-image",
        width: 1200,
        height: 630,
        alt: "Mehul Arora — Full Stack Developer",
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full antialiased", outfit.className, outfit.variable, geistMono.variable)}
    >
      <body
        className="min-h-full flex flex-col bg-background text-foreground"
        suppressHydrationWarning
      >
        <ScrollProgress />
        <SeasonProvider>
          <SeasonalEffects />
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
