import { LightWave } from "@/components/backdrop/Backdrop";
import { Clients } from "@/components/sections/Clients";
import { StickyBookingBar } from "@/components/booking/StickyBookingBar";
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
import { Pains } from "@/components/sections/Pains";
import { Preloader } from "@/components/sections/Preloader";
import { Pricing } from "@/components/sections/Pricing";
import { Process } from "@/components/sections/Process";
import { Projects } from "@/components/sections/Projects";
import { StackSecurity } from "@/components/sections/StackSecurity";
import { LiveSystem } from "@/components/sections/system/LiveSystem";
import { copy } from "@/content";
import { ChapterIndex } from "@/components/journey/ChapterNav";
import { Thread } from "@/components/journey/Thread";

export default function HomePage() {
  return (
    <>
      <Preloader line={copy.preloader.line} />
      <Header />
      <main id="contenido" tabIndex={-1} className="relative outline-none">
        <Hero />
        <LightWave />
        <Clients />
        <Pains />
        <LiveSystem />
        <DemoSection />
        <Projects />
        <Process />
        <Founders />
        <Commitments />
        <Pricing />
        <StackSecurity />
        <Comparison />
        <Faq />
        <LightWave flip tone="violet" />
        <Contact />
        <Thread />
      </main>
      <ChapterIndex />
      <Footer />
      <StickyBookingBar />
      <JsonLd />
    </>
  );
}
