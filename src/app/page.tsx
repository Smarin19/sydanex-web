import { Clients } from "@/components/sections/Clients";
import { Commitments } from "@/components/sections/Commitments";
import { Comparison } from "@/components/sections/Comparison";
import { Contact } from "@/components/sections/contact/Contact";
import { DemoSection } from "@/components/sections/demo/DemoSection";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";
import { Founders } from "@/components/sections/Founders";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/hero/Hero";
import { JsonLd } from "@/components/sections/JsonLd";
import { NucleoSequence } from "@/components/sections/nucleo/NucleoSequence";
import { Pains } from "@/components/sections/Pains";
import { Preloader } from "@/components/sections/Preloader";
import { Pricing } from "@/components/sections/Pricing";
import { Process } from "@/components/sections/Process";
import { Projects } from "@/components/sections/Projects";
import { StackSecurity } from "@/components/sections/StackSecurity";
import { LiveSystem } from "@/components/sections/system/LiveSystem";
import { Chapter } from "@/components/ui/Chapter";
import { NucleoLayer } from "@/components/webgl/NucleoLayer";
import { copy } from "@/content";

/**
 * Page order follows 03 §5.9. One fixed Núcleo canvas sits behind the content and travels between
 * DOM anchors (hero → sequence → pains → picker → contact); opaque sections simply cover it.
 * Two theme chapters at most: dark → light (team to pricing), light → dark (comparison).
 */
export default function HomePage() {
  return (
    <>
      <Preloader line={copy.preloader.line} />
      <Header />
      <NucleoLayer label={copy.hero.canvasLabel} />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <NucleoSequence />
        <Clients />
        <Pains />
        <LiveSystem />
        <DemoSection />
        <Projects />
        <Process />
        <Chapter to="light">
          <Founders />
          <Commitments />
          <StackSecurity />
          <Pricing />
        </Chapter>
        <Chapter to="dark">
          <Comparison />
        </Chapter>
        <Faq />
        <Contact />
      </main>
      <Footer />
      <JsonLd />
    </>
  );
}
