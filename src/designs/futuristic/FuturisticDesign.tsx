import { useCallback, useState } from "react";

// Layout pieces specific to this design
import { CommandPalette, usePaletteShortcut } from "./components/CommandPalette";
import { Footer } from "./components/Footer";
import { HudBackground } from "./components/HudBackground";
import { MobileBar, Sidebar } from "./components/Sidebar";

// Page sections, in the order they appear
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Contact } from "./sections/Contact";

export default function FuturisticDesign() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => setPaletteOpen(true), []);
  usePaletteShortcut(openPalette);

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-bg font-grotesk text-fg">
      <HudBackground />
      <Sidebar onOpenPalette={openPalette} />
      <MobileBar onOpenPalette={openPalette} />
      <main id="main" className="px-5 sm:px-8 lg:ml-64 lg:px-14 xl:px-20">
        <div className="mx-auto max-w-6xl">
          <Hero onOpenPalette={openPalette} />
          <About />
          <Experience />
          <Projects />
          <Skills />
          <Contact />
          <Footer />
        </div>
      </main>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
