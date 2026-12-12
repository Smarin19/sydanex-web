import { Clients } from "@/components/sections/Clients";
import { Commitments } from "@/components/sections/Commitments";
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
import { StackSecurity } from "@/components/sections/StackSecurity";
import { LiveSystem } from "@/components/sections/system/LiveSystem";
import { copy } from "@/content";

export default function HomePage() {
  return (
    <>
      <Preloader line={copy.preloader.line} />
      <Header />
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Hero />
        <Clients />
        <Pains />
        <LiveSystem />
        <DemoSection />
        <Process />
        <Founders />
        <Commitments />
        <Pricing />
        <StackSecurity />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <JsonLd />
    </>
  );
}
