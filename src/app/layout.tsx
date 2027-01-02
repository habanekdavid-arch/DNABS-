import type { Metadata } from "next";
import localFont from "next/font/local";
import CookieConsent from "@/components/CookieConsent";
import Meranie from "@/components/Meranie";
import { LanguageProvider } from "@/lib/i18n";
import DokonciObjednavku from "@/components/DokonciObjednavku";
import Dekoracie from "@/components/Dekoracie";
import SmoothAnchors from "@/components/SmoothAnchors";
import "./globals.css";

/* Písma sú v repe, nie z Google Fonts.
   `next/font/google` si ich sťahuje pri builde, a keď sa sieť na Verceli
   nechytí, build spadne na „module not found" — stalo sa to pri PR #59
   aj #60. Lokálne súbory túto závislosť rušia: build už nepotrebuje
   sieť. Súbory sú zlúčené podmnožiny latin + latin-ext, takže slovenská
   diakritika je celá.

   Vrchná časť webu — nadpisy Manrope 800, text Geist, štítky Geist Mono. */
const manrope = localFont({
  variable: "--font-manrope",
  display: "swap",
  src: [{ path: "./pisma/manrope-800-normal.woff2", weight: "800", style: "normal" }],
});

const geist = localFont({
  variable: "--font-geist",
  display: "swap",
  src: [{ path: "./pisma/geist-400-normal.woff2", weight: "400", style: "normal" }, { path: "./pisma/geist-500-normal.woff2", weight: "500", style: "normal" }],
});

const geistMono = localFont({
  variable: "--font-geist-mono",
  display: "swap",
  src: [{ path: "./pisma/geist-mono-400-normal.woff2", weight: "400", style: "normal" }],
});

const spaceGrotesk = localFont({
  variable: "--font-space-grotesk",
  display: "swap",
  src: [{ path: "./pisma/space-grotesk-400-normal.woff2", weight: "400", style: "normal" }, { path: "./pisma/space-grotesk-500-normal.woff2", weight: "500", style: "normal" }, { path: "./pisma/space-grotesk-600-normal.woff2", weight: "600", style: "normal" }, { path: "./pisma/space-grotesk-700-normal.woff2", weight: "700", style: "normal" }],
});

const spaceMono = localFont({
  variable: "--font-space-mono",
  display: "swap",
  src: [{ path: "./pisma/space-mono-400-normal.woff2", weight: "400", style: "normal" }, { path: "./pisma/space-mono-700-normal.woff2", weight: "700", style: "normal" }],
});

const instrumentSerif = localFont({
  variable: "--font-instrument-serif",
  display: "swap",
  src: [{ path: "./pisma/instrument-serif-400-normal.woff2", weight: "400", style: "normal" }, { path: "./pisma/instrument-serif-400-italic.woff2", weight: "400", style: "italic" }],
});

const bricolage = localFont({
  variable: "--font-bricolage",
  display: "swap",
  src: [{ path: "./pisma/bricolage-grotesque-600-normal.woff2", weight: "600", style: "normal" }, { path: "./pisma/bricolage-grotesque-700-normal.woff2", weight: "700", style: "normal" }, { path: "./pisma/bricolage-grotesque-800-normal.woff2", weight: "800", style: "normal" }],
});

const allura = localFont({
  variable: "--font-allura",
  display: "swap",
  src: [{ path: "./pisma/allura-400-normal.woff2", weight: "400", style: "normal" }],
});

/* Jedna adresa na jednom mieste — používa ju metadata aj štruktúrované dáta. */
const WEB = "https://dnabs.online";

/**
 * Štruktúrované dáta pre Google. Je to jeden @graph, nie tri samostatné
 * skripty, aby sa dali uzly navzájom poprepájať cez @id — Google tak vie,
 * že Organization, WebSite aj LocalBusiness opisujú tú istú firmu.
 *
 * Pre značkový dopyt („dnabs") je dôležitý najmä uzol Organization: z neho
 * Google berie názov, logo a odkazy na profily (sameAs) do bočného panela.
 */
const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${WEB}/#organizacia`,
      name: "DNABS",
      /* Variácie, ktoré ľudia reálne píšu do hľadania. */
      alternateName: ["DNABS digitálne štúdio", "DNABS štúdio", "dnabs.online"],
      url: `${WEB}/`,
      /* Naschvál PNG a nie logo.svg: Google pre logo v štruktúrovaných
         dátach prijíma len .jpg, .png a .gif — SVG ignoruje. Súbor je
         vyrenderovaný z logo.svg, takže sa obe verzie zhodujú. */
      logo: {
        "@type": "ImageObject",
        "@id": `${WEB}/#logo`,
        url: `${WEB}/logo.png`,
        contentUrl: `${WEB}/logo.png`,
        width: 1200,
        height: 575,
        caption: "DNABS",
      },
      image: { "@id": `${WEB}/#logo` },
      email: "contact.dnabs@gmail.com",
      telephone: "+421949390797",
      foundingDate: "2026",
      areaServed: { "@type": "Country", name: "Slovensko" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bratislava",
        addressCountry: "SK",
      },
      sameAs: ["https://www.instagram.com/dnabs.sk/"],
      /* Čomu sa venujeme — pomáha Google priradiť značku k témam. */
      knowsAbout: ["Tvorba webov", "Webové aplikácie", "AI automatizácie", "AI agenti", "Automatizácia procesov", "Digitálny marketing"],
    },
    {
      "@type": "WebSite",
      "@id": `${WEB}/#web`,
      url: `${WEB}/`,
      name: "DNABS",
      inLanguage: "sk-SK",
      publisher: { "@id": `${WEB}/#organizacia` },
    },
    {
      "@type": "LocalBusiness",
      "@id": `${WEB}/#prevadzka`,
      name: "DNABS",
      url: `${WEB}/`,
      email: "contact.dnabs@gmail.com",
      telephone: "+421949390797",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bratislava",
        addressCountry: "SK",
      },
      parentOrganization: { "@id": `${WEB}/#organizacia` },
    },
  ],
};

/**
 * GA4 Measurement ID. Nie je to tajný údaj — v zdrojáku stránky ho vidí každý,
 * rovnako ako Ads tag nižšie, preto je tu natvrdo ako fallback. Cez
 * NEXT_PUBLIC_GA4_ID sa dá prebiť (napr. iná property pre testovacie
 * prostredie); prázdny reťazec GA4 vypne úplne.
 */
const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "G-WPM8C948S2";

/* Rovnaký zdroj pravdy ako v lib/analytics.ts — id účtu Google Ads. */
const ADS_ID = process.env.NEXT_PUBLIC_ADS_ID ?? "AW-18360461587";

export const metadata: Metadata = {
  metadataBase: new URL(WEB),
  title: {
    /* Názov značky je naschvál na začiatku — pri dopyte „dnabs" Google
       zvýrazňuje zhodu v titulku a ten rozhoduje, či výsledok vyzerá
       ako oficiálna stránka firmy. */
    default: "DNABS — digitálne štúdio | weby, aplikácie a AI automatizácie",
    template: "%s | DNABS",
  },
  description:
    "DNABS je digitálne štúdio z Bratislavy — weby, aplikácie, AI automatizácie a digitálny marketing pre firmy, ktoré chcú zrýchliť svoje procesy. Bezplatná 30-minútová konzultácia.",
  applicationName: "DNABS",
  keywords: ["DNABS", "digitálne štúdio", "tvorba webov", "webové aplikácie", "AI automatizácie", "AI agenti", "automatizácia procesov", "digitálny marketing", "Bratislava"],
  authors: [{ name: "DNABS", url: WEB }],
  creator: "DNABS",
  publisher: "DNABS",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      /* Bez tohto Google v značkovom výsledku ukáže len drobný náhľad
         alebo žiadny — veľký náhľad a dlhší popis treba povoliť. */
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  /* Token zo Search Console. Súbor /googledd910b1d2f6ab20f.html už v public/
     je; meta značka je druhý, nezávislý dôkaz vlastníctva — stačí doplniť
     NEXT_PUBLIC_GOOGLE_VERIFICATION a nič v kóde sa nemení. */
  verification: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION }
    : undefined,
  openGraph: {
    title: "DNABS — digitálne štúdio",
    description:
      "Bezplatná 30-minútová konzultácia. Weby, aplikácie, AI automatizácie a digitálny marketing pre firmy, ktoré chcú zrýchliť svoje procesy.",
    url: `${WEB}/`,
    siteName: "DNABS",
    locale: "sk_SK",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DNABS — digitálne štúdio",
    description:
      "Weby, aplikácie, AI automatizácie a digitálny marketing. Bezplatná 30-minútová konzultácia.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="sk"
      className={`${spaceGrotesk.variable} ${spaceMono.variable} ${instrumentSerif.variable} ${bricolage.variable} ${allura.variable} ${manrope.variable} ${geist.variable} ${geistMono.variable}`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                'ad_storage': 'denied',
                'ad_user_data': 'denied',
                'ad_personalization': 'denied',
                'analytics_storage': 'denied'
              });
              // Bez url_passthrough sa gclid stratí hneď na prvej navigácii:
              // kým návštevník neodklikne súhlas, gtag nesmie zapísať cookie
              // _gcl_aw, a formulár končí presmerovaním na /dakujeme, kde už
              // gclid v adrese nie je. Konverzia potom dorazí bez toho, aby sa
              // dala priradiť ku kampani. Toto ho prenáša v adrese.
              gtag('set', 'url_passthrough', true);
              // Keď je ad_storage zamietnuté, posielať identifikátory kliku aj
              // tak by bolo v rozpore so súhlasom — toto ich z pingu odstráni.
              gtag('set', 'ads_data_redaction', true);
              gtag('js', new Date());
              gtag('config', '${ADS_ID}', { 'allow_enhanced_conversions': true });
              ${GA4_ID ? `gtag('config', '${GA4_ID}');` : ""}
            `,
          }}
        />
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`}></script>
      </head>
      <body>
        {/* Jazyk je spoločný pre celý web — prepínač na jednej stránke
            platí aj na ostatných aj v cookie lište. */}
        <LanguageProvider>
          {children}
          <DokonciObjednavku />
          <CookieConsent />
        </LanguageProvider>
        {/* Zachytenie zdroja návštevy a meranie klikov na kontakt.
            Nič nevykresľuje, musí ale byť na každej stránke. */}
        <Meranie />
        <SmoothAnchors />
        <Dekoracie />
      </body>
    </html>
  );
}
