/**
 * Sisäiset linkit vanhoista top-blogeista kevätkauden 2027 sivuille (2026-12-22). Lähteet: Search Consolen
 * sivuvienti 28 pv (vienti 2026-11-23, .cowork/syote), eniten klikatut blogit. Lisätään artikkelin loppuun "Lue myös"
 * -osiona (src/data/blog.ts), joten linkit ovat myös esirenderöidyssä HTML:ssä.
 */
export const LUE_MYOS: Record<string, { href: string; teksti: string }[]> = {
  "lahja-miehelle-30v-40v-50v-60v": [
    { href: "/blogi/30v-lahja-naiselle-ja-miehelle", teksti: "30v lahja: hauskat ideat kolmekymppiselle" },
    { href: "/blogi/40v-lahja-naiselle-ja-miehelle", teksti: "40v lahja: hauskat ideat nelikymppiselle" },
    { href: "/blogi/mita-lahjaksi-60-vuotiaalle-miehelle-jolla-on-jo-kaikkea", teksti: "Mitä lahjaksi 60-vuotiaalle miehelle, jolla on jo kaikkea" },
  ],
  "lahja-naiselle-30v-40v-50v-60v": [
    { href: "/blogi/30v-lahja-naiselle-ja-miehelle", teksti: "30v lahja naiselle ja miehelle" },
    { href: "/blogi/40v-lahja-naiselle-ja-miehelle", teksti: "40v lahja naiselle ja miehelle" },
  ],
  "hauskimmat-elakelahjat-selviytymisopas": [
    { href: "/blogi/elakelahja-tyokaverille", teksti: "Eläkelahja työkaverille" },
    { href: "/blogi/elakelahja-tyontekijalle", teksti: "Eläkelahja työntekijälle yrityksen puolesta" },
    { href: "/blogi/laksiaislahja-tyokaverille", teksti: "Läksiäislahja työkaverille" },
  ],
  "parhaat-hauskat-lahjat-miehelle": [
    { href: "/blogi/40v-lahja-naiselle-ja-miehelle", teksti: "40v lahja" },
    { href: "/blogi/hauskat-valmistujaislahjat-2026", teksti: "Hauskat valmistujaislahjat" },
  ],
  "mita-antaa-50-vuotiaalle-jolla-on-jo-kaikkea": [
    { href: "/blogi/40v-lahja-naiselle-ja-miehelle", teksti: "40v lahja naiselle ja miehelle" },
    { href: "/blogi/mita-lahjaksi-60-vuotiaalle-miehelle-jolla-on-jo-kaikkea", teksti: "Mitä lahjaksi 60-vuotiaalle miehelle, jolla on jo kaikkea" },
  ],
  "hauskat-lahjat-tyokavereille-opas": [
    { href: "/blogi/laksiaislahja-tyokaverille", teksti: "Läksiäislahja työkaverille" },
    { href: "/blogi/elakelahja-tyokaverille", teksti: "Eläkelahja työkaverille" },
  ],
  "hauskat-pikkujoululahjat-tyokavereille": [
    { href: "/blogi/laksiaislahja-tyokaverille", teksti: "Läksiäislahja työkaverille" },
  ],
  "joululahja-tyontekijoille": [
    { href: "/blogi/elakelahja-tyontekijalle", teksti: "Eläkelahja työntekijälle" },
  ],
  "hauska-lahja-kaverille": [
    { href: "/blogi/lahja-tyttoystavalle-tai-poikaystavalle", teksti: "Lahja tyttöystävälle tai poikaystävälle" },
    { href: "/blogi/abipaidat-penkkareihin-2027", teksti: "Abipaidat penkkareihin 2027" },
  ],
};

/** "Lue myös" -osio markdownina artikkelin loppuun (tyhjä, jos sivulla ei ole linkkejä). */
export function lueMyosOsio(slug: string): string {
  const l = LUE_MYOS[slug];
  if (!l?.length) return "";
  return `\n\n## Lue myös\n\n${l.map((x) => `- [${x.teksti}](${x.href})`).join("\n")}`;
}
