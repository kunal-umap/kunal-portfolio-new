import { motion, useScroll, useSpring } from "motion/react";

// Layout pieces specific to this design
import { Backdrop } from "./components/Backdrop";
import { CursorFollower } from "./components/CursorFollower";
import { FloatingNav } from "./components/FloatingNav";
import { HeroPortraitOverlay } from "./components/HeroPortrait";
import { VelocityMarquee } from "./components/VelocityMarquee";
import { Footer } from "./components/Footer";

// Page sections, in the order they appear
import { Hero } from "./sections/Hero";
import { About } from "./sections/About";
import { Experience } from "./sections/Experience";
import { Projects } from "./sections/Projects";
import { Skills } from "./sections/Skills";
import { Contact } from "./sections/Contact";

const marqueeWords = ["Java", "Spring Boot", "Kafka", "Microservices", "Oracle", "React", "Docker", "AWS"];

export default function ImmersiveDesign() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

  return (
    <div className="relative min-h-dvh overflow-x-clip font-sans text-fg">
      <motion.div style={{ scaleX: progress }} className="fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gradient-to-r from-accent to-accent-2" aria-hidden />
      <Backdrop />
      <HeroPortraitOverlay />
      <FloatingNav />
      <CursorFollower />
      <main id="main" className="mx-auto max-w-6xl px-5 sm:px-8">
        <Hero />
        <VelocityMarquee words={marqueeWords} />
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
