// Layout pieces specific to this design
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";

// Page sections, in the order they appear
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Contact } from "./sections/Contact";

export default function MinimalDesign() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-bg font-sans text-fg">
      <Header />
      <main id="main" className="mx-auto max-w-5xl px-6">
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
        <Footer />
      </main>
    </div>
  );
}
