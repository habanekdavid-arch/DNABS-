import type { Metadata } from "next";
import TopNav from "@/components/hero/TopNav";
import HeroTop from "@/components/hero/HeroTop";
import WebZPromptu from "@/components/WebZPromptu";
import Konfigurator from "@/components/Konfigurator";
import AiAutomatizacie from "@/components/AiAutomatizacie";
import Agenti from "@/components/Agenti";
import { agentiSaPlatia } from "@/lib/agenti/platby";
import HowItWorks from "@/components/HowItWorks";
import ServicesMarquee from "@/components/ServicesMarquee";
import Services from "@/components/Services";
import ImpactCharts from "@/components/ImpactCharts";
import Spolupraca from "@/components/Spolupraca";
import CtaBand from "@/components/CtaBand";
import Referencie from "@/components/Referencie";
import PruhKonzultacia from "@/components/PruhKonzultacia";
import HomeFaq from "@/components/HomeFaq";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

/* Kanonická adresa je tu naschvál po stránkach a nie v layoute:
   v layoute by ju zdedili všetky podstránky a každá by na seba
   hlásila úvodnú stránku. */
export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <TopNav />
      <main id="top">
        {/* Realizácie sú v koláži hore v hero — samostatná sekcia
            s jedným projektom už len opakovala to isté. */}
        <HeroTop />
        {/* Hneď pod hero: pár viet o firme, fotky a z toho hotový web.
            Najrýchlejšia cesta od návštevy k objednávke. */}
        <WebZPromptu />
        {/* Alebo druhá cesta: konfigurátor, kde si web poskladá sám. */}
        <Konfigurator />
        {/* Hneď pod staviteľom: hotové veci, ktoré sa dajú kúpiť na
            jedno kliknutie. Kto si web stavať nechce, má tu druhý
            dôvod ostať. */}
        <Agenti platby={agentiSaPlatia()} />
        <HowItWorks />
        <ServicesMarquee />
        <ImpactCharts />
        <Services />
        <Spolupraca />
        <CtaBand />
        {/* Dlhá sekcia „o nás" je preč — namiesto nej len tenký pruh
            s výzvou na formulár. */}
        <PruhKonzultacia />
        {/* AI automatizácie tesne pred otázkami — kto sa sem doscrolluje,
            už vie, čo robíme, a FAQ potom odpovie aj na otázky o AI. */}
        <AiAutomatizacie />
        <HomeFaq />
        <Referencie />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
