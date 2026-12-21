import { TOIMITUSAIKA_TEKSTI } from "@/config/toimitus";

/**
 * Suora vastaus H1:n alle (src/data/blogVastaukset.ts) kevätkauden 2027 artikkeleille ja 2026-12-22 laajennetuille
 * sivuille. Faktat reposta: tuotteet katalogista, toimitusaika vakiosta. Ei epävarmuussanoja eikä ajatusviivoja.
 */
export const KEVAT_VASTAUKSET: Record<string, string> = {
  "elakelahja-tyokaverille":
    "Hyvä eläkelahja työkaverille on hauska paita tai huppari, jonka teksti juhlii vapaata aikaa, esimerkiksi Eläkeläinen. Kaikki päivät ovat lauantaita. Työporukka antaa sen yhteislahjana läksiäisissä, ja alla ovat kolme valintaa suoraan koriin.",
  "mita-lahjaksi-60-vuotiaalle-miehelle-jolla-on-jo-kaikkea":
    "60-vuotiaalle miehelle, jolla on jo kaikkea, sopii lahja, jota hänellä ei vielä ole: hauska 60v-paita tai -huppari, jonka vitsi osuu ikään, harrastukseen tai työhön. Alla ovat kolme valintaa, ja artikkelissa on ideat harrastuksen mukaan.",
  "lahja-tyttoystavalle-tai-poikaystavalle":
    "Hauska lahja tyttöystävälle tai poikaystävälle on paita tai huppari, jonka vitsi on teidän yhteinen. Alla ovat kolme valintaa suoraan koriin, ja artikkelissa on ideat harrastuksen ja parisuhteen vaiheen mukaan.",
  "hauska-lahja-opettajalle":
    "Hyvä lahja opettajalle kevätjuhlaan on hauska opettajapaita, jonka teksti tulee luokkahuoneesta, esimerkiksi Lukuvuosi ohi. Ääni palaa elokuussa. Liitä mukaan kortti oppilaiden nimillä ja tilaa vähintään kolme viikkoa ennen juhlaa.",
  "hauskat-valmistujaislahjat-2026":
    `Hauska valmistujaislahja on paita tai huppari, jonka vitsi osuu valmistuvan alaan: sairaanhoitajalle, insinöörille, sähköasentajalle tai kokille on omat mallinsa, ja ylioppilaalle sopii oma teksti. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, joten tilaa kolme viikkoa ennen juhlaa.`,
};
