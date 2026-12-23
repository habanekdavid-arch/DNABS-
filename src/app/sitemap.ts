import type { MetadataRoute } from "next";
import { niches } from "@/data/niches";
import { PROJEKTY } from "@/data/hlavicka";
import { VSTUPNE_STRANKY } from "@/data/vstupneStranky";

const BASE_URL = "https://dnabs.online";

/* Jeden čas pre celý beh — v builde je to dátum nasadenia. Google berie
   lastModified ako pomôcku pri rozhodovaní, čo prejsť znova. */
const UPRAVENE = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE_URL}/`, lastModified: UPRAVENE, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE_URL}/o-nas`, lastModified: UPRAVENE, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/stavitel`, lastModified: UPRAVENE, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE_URL}/stavitel/navod`, lastModified: UPRAVENE, changeFrequency: "monthly", priority: 0.6 },
    /* Vstupné stránky pre skupiny reklám. Majú vyššiu prioritu než
       realizácie — vedú na ne platené kampane. */
    ...VSTUPNE_STRANKY.flatMap((stranka) => [
      {
        url: `${BASE_URL}/${stranka.slug}`,
        lastModified: UPRAVENE,
        changeFrequency: "monthly" as const,
        priority: 0.9,
      },
      /* Česká verzia je samostatná adresa, takže patrí do mapy zvlášť —
         hreflang hovorí Googlu, že patria k sebe, nie že stačí jedna. */
      {
        url: `${BASE_URL}/cs/${stranka.slugCs}`,
        lastModified: UPRAVENE,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      },
    ]),
    /* Podstránky realizácií doteraz v mape chýbali, takže sa k nim Google
       dostal len preklikom z koláže na úvode — a k tým, čo sú v koláži nižšie,
       často vôbec. */
    ...PROJEKTY.map((projekt) => ({
      url: `${BASE_URL}/realizacie/${projekt.slug}`,
      lastModified: UPRAVENE,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...niches.map((niche) => ({
      url: `${BASE_URL}/weby-pre/${niche.slug}`,
      lastModified: UPRAVENE,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${BASE_URL}/obchodne-podmienky`, lastModified: UPRAVENE, changeFrequency: "yearly", priority: 0.3 },
    { url: `${BASE_URL}/cookies`, lastModified: UPRAVENE, changeFrequency: "yearly", priority: 0.3 },
  ];
}
