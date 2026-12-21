/**
 * Germany 2027/28 — institution photographs and their credits.
 *
 * Every image is sourced from a Wikimedia Commons/Wikipedia file, an
 * official university/city page, or a public cultural portal — never from
 * stock-agency previews. The credit line and the source page are recorded
 * here and rendered on /credits next to every German card that uses them.
 */

export interface GermanyPhoto {
  /** Path served by the app. */
  src: string;
  /** Short credit as shown on the credits page. */
  credit: string;
  /** Source page the image was taken from. */
  sourceUrl: string;
  /** Where the source page sits (Wikimedia / official / public portal). */
  provider: "Wikimedia" | "Official university" | "Public portal";
}

export const GERMANY_PHOTOS: Record<string, GermanyPhoto> = {
  "tu-chemnitz": {
    src: "/images/institutions/germany/tu-chemnitz.jpg",
    credit: "Hauptgebäude der TU Chemnitz",
    sourceUrl: "https://wikiwand.com/de/Technische_Universit%C3%A4t_Chemnitz",
    provider: "Wikimedia",
  },
  "ovgu-magdeburg": {
    src: "/images/institutions/germany/ovgu-magdeburg.jpg",
    credit: "Eingang der Otto-von-Guericke-Universität Magdeburg",
    sourceUrl: "https://www.magdeburg.de/B%C3%BCrger-Stadt/System/Adressen/Otto-von-Guericke-Universit%C3%A4t.php?ModID=9&FID=698.1325.1",
    provider: "Public portal",
  },
  "tu-darmstadt": {
    src: "/images/institutions/germany/tu-darmstadt.jpg",
    credit: "Altes Hauptgebäude der Technischen Universität Darmstadt (2015)",
    sourceUrl: "https://de.wikipedia.org/wiki/Altes_Hauptgeb%C3%A4ude_der_Technischen_Hochschule_Darmstadt",
    provider: "Wikimedia",
  },
  "tu-dresden": {
    src: "/images/institutions/germany/tu-dresden.jpg",
    credit: "TU Dresden, Gebäude am Weberplatz",
    sourceUrl: "https://commons.wikimedia.org/wiki/Category:Weberplatz_(TU_Dresden)",
    provider: "Wikimedia",
  },
  "rptu-kaiserslautern-landau": {
    src: "/images/institutions/germany/rptu-kaiserslautern-landau.jpg",
    credit: "Campus Kaiserslautern der RPTU mit Audimax",
    sourceUrl: "https://de.wikipedia.org/wiki/Rheinland-Pf%C3%A4lzische_Technische_Universit%C3%A4t_Kaiserslautern-Landau",
    provider: "Wikimedia",
  },
  "university-of-kassel": {
    src: "/images/institutions/germany/university-of-kassel.jpg",
    credit: "Universität Kassel — Campus",
    sourceUrl: "https://kassel.de/einrichtungen/gaeste/kassel-gruppen/gruppenfuehrungen/campusfuehrung.php",
    provider: "Public portal",
  },
  "hhu-duesseldorf": {
    src: "/images/institutions/germany/hhu-duesseldorf.jpg",
    credit: "Heinrich-Heine-Universität Düsseldorf — Campus Magistrale",
    sourceUrl: "https://www.european-studies.hhu.de/en/study-in-duesseldorf/heinrich-heine-university",
    provider: "Official university",
  },
  "university-of-bonn": {
    src: "/images/institutions/germany/university-of-bonn.jpg",
    credit: "Hauptgebäude der Universität Bonn (ehem. Kurfürstliches Schloss)",
    sourceUrl: "https://www.kuladig.de/Objektansicht/O-78588-20131104-8",
    provider: "Public portal",
  },
  "kiel-university-cau": {
    src: "/images/institutions/germany/kiel-university-cau.jpg",
    credit: "Campus Westring der Christian-Albrechts-Universität zu Kiel (CAU)",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Campus_Westring_der_Christian-Albrechts-Universit%C3%A4t_(CAU)_(Kiel_32.172).jpg",
    provider: "Wikimedia",
  },
  "hochschule-rhein-waal": {
    src: "/images/institutions/germany/hochschule-rhein-waal.jpg",
    credit: "Campus Kleve der Hochschule Rhein-Waal",
    sourceUrl: "https://www.hochschule-rhein-waal.de/kennenlernen/standorte/campus-kleve",
    provider: "Official university",
  },
  "justus-liebig-university-giessen": {
    src: "/images/institutions/germany/justus-liebig-university-giessen.jpg",
    credit: "Altbau der Justus-Liebig-Universität Gießen",
    sourceUrl: "https://www.wikiwand.com/en/University_of_Giessen",
    provider: "Wikimedia",
  },
  "hochschule-rheinmain": {
    src: "/images/institutions/germany/hochschule-rheinmain.jpg",
    credit: "Hochschule RheinMain, Außenansicht A-Gebäude am Campus Kurt-Schumacher-Ring",
    sourceUrl: "https://hs-rm.de/en/contact-and-service",
    provider: "Official university",
  },
  "paderborn-university": {
    src: "/images/institutions/germany/paderborn-university.jpg",
    credit: "Paderborn University — Gebäude Q",
    sourceUrl: "https://www.uni-paderborn.de/en/",
    provider: "Official university",
  },
  "hochschule-fulda": {
    src: "/images/institutions/germany/hochschule-fulda.jpg",
    credit: "Campus Fulda der Hochschule Fulda",
    sourceUrl: "https://www.hs-fulda.de/oecotrophologie/about-us-1/campus-fulda-1",
    provider: "Official university",
  },
};

export function germanyPhoto(slug: string): GermanyPhoto | undefined {
  return GERMANY_PHOTOS[slug];
}
