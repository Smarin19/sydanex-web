import { LightWave } from "@/components/backdrop/Backdrop";
import { StickyBookingBar } from "@/components/booking/StickyBookingBar";
import { Clients } from "@/components/sections/Clients";
import { Comparison } from "@/components/sections/Comparison";
import { Contact } from "@/components/sections/contact/Contact";
import { DemoSection } from "@/components/sections/demo/DemoSection";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";
import { Founders } from "@/components/sections/Founders";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/hero/Hero";
import { HowWeWork } from "@/components/sections/HowWeWork";
import { JsonLd } from "@/components/sections/JsonLd";
import { Preloader } from "@/components/sections/Preloader";
import { PainsSystem } from "@/components/sections/system/PainsSystem";
import { copy } from "@/content";
import { ChapterIndex } from "@/components/journey/ChapterNav";
import { Thread } from "@/components/journey/Thread";

/**
 * One job per section (references/research/05, "conviction ladder"), as the founders adjusted it
 * on 2026-12-18: the first screen, the client logos band, recognition (pains + module map), proof
 * by showing (the day demo and its second act, "Antes, y con SYDANEX"), risk removal, the people,
 * objections, action.
 */
export default function HomePage() {
  return (
    <>
      <Preloader line={copy.preloader.line} />
      <Header />
      <main id="contenido" tabIndex={-1} className="relative overflow-x-clip outline-none">
        <Hero />
        <Clients />
        <PainsSystem />
        <DemoSection />
        <Comparison />
        <HowWeWork />
        <Founders />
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
