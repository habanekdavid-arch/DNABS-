import type { Metadata } from "next";
import TopNav from "@/components/hero/TopNav";
import HeroTop from "@/components/hero/HeroTop";
import RychlyStart from "@/components/RychlyStart";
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
        {/* Hneď pod hero: názov firmy, odbor a tri hotové návrhy.
            Najrýchlejšia cesta od návštevy k objednávke. Formulár na
            mieru aj kontakt ostávajú nižšie ako druhá možnosť. */}
        <RychlyStart />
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
        {/* Hneď za vysvetlením, ako automatizácia funguje, nech si ju
            vie človek rovno aj kúpiť. */}
        {/* Kartou sa agent kúpi len vtedy, keď sú kľúče Stripe nastavené. */}
        <Agenti platby={agentiSaPlatia()} />
        <HomeFaq />
        <Referencie />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
