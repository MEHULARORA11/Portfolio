import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { About } from "@/components/about";
import { Timeline } from "@/components/timeline";
import { Projects } from "@/components/projects";
import { Certificates } from "@/components/certificates";
import { Videos } from "@/components/videos";
import { GitHubGraph } from "@/components/github-graph";
import { Skills } from "@/components/skills";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { ProgressiveBlur } from "@/components/ui/progressive-blur";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="page-width relative">
        <Hero />
        <About />
        <Timeline />
        <Skills />
        <GitHubGraph />
        <Projects />
        <Videos />
        <Certificates />
        <Contact />
      </main>

      <div className="page-width relative pb-12">
        <Footer />
      </div>

      <ProgressiveBlur
        className="fixed bottom-0 left-0 right-0 z-30"
        position="bottom"
        height="32px"
      />
    </>
  );
}
