import type { Metadata } from "next";
import { cennik } from "@/lib/stavitel/platby";
import Stavitel from "@/components/stavitel/Stavitel";

export const metadata: Metadata = {
  title: "Postav si web sám — s kalkulačkou aj rezerváciou",
  description: "Poskladaj si web pre svoju firmu bez programovania. Vyber odbor a štýl, zmeň texty, farby a sekcie a hneď vidíš výsledok. Bez registrácie.",
  alternates: { canonical: "/stavitel" },
  openGraph: { title: "Postav si web sám | DNABS", description: "Web pre tvoju firmu s cenovou kalkulačkou alebo rezerváciou. Bez registrácie.", url: "https://dnabs.online/stavitel", siteName: "DNABS", locale: "sk_SK", type: "website" },
};

export default function StranaStavitel() {
  return <Stavitel lokalne={process.env.NODE_ENV !== "production"} cennik={cennik()} />;
}
