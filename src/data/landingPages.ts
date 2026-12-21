/**
 * Laskeutumissivut (seo/avainsanat.csv, prioriteetit 1 ja 2). Yksi lähde React-sivulle
 * (src/pages/LandingPage.tsx), esirenderöinnille (src/seo/prerender/pages.ts), sivukartalle
 * (api/sitemap.js, synkronointi testattu) ja Joululahjat-valikolle.
 *
 * Tuotesääntö: sivulla näytetään vain myynnissä olevia tuotteita (use-products.ts ja
 * normalizeProducts suodattavat luonnokset ja piilotetut kategoriat, mm. mukit), jotka sivun
 * suodatin hyväksyy. Sivu julkaistaan vain, jos sopivia tuotteita on vähintään 8
 * (LANDING_MIN_PRODUCTS, testattu tuotedatan tilannekuvaa vasten). Liian pienet sivut on
 * yhdistetty lähimpään sivuun (LANDING_REDIRECTS + vercel.json).
 *
 * Tekstisäännöt: ei ajatusviivoja, ei todistamattomia superlatiiveja, ei väitettä painatuksesta
 * Suomessa, ei muuta joulun tilauspäivää kuin src/data/christmas.ts.
 */
import type { Product } from "@/types/product";
import { getPriorityRank } from "@/lib/productPriority";
import { onPiilotettuTuote } from "@/lib/hiddenCategories";
import { CHRISTMAS_DEADLINE_PROMISE } from "./christmas";
import { FATHERS_DAY_TEXT, joulunTilauspaivaTyypille, paivaLyhyt } from "./campaignSchedule";
import { TPAITAPARI_KAMPANJA } from "../../api/_lib/vakiot.js";
import TOP50 from "../../api/_lib/top50.generated.js";
import { isanpaivaLause, jouluMetaLause } from "./tilauspaivat";
import { LANDING_REDIRECTS } from "./landingRoutes";
import { sarjaPages, SARJA_SIVUT } from "./landingPagesSarjat";
import { LAHJAOPPAAT } from "./lahjaoppaat2026";
import { JOULUMALLISTO_SLUGIT } from "./joulumallisto2026";
import { AUKOT_ISA_SLUGIT } from "./aukkomallisto2026";
import { AIHE_SIVUT, UUSI_AMMATTI, UUSI_OLUT, UUSI_SAUNA } from "./landingPagesAiheet";
import { AMMATTI_SIVUT, AMMATTISIVU_LINKIT } from "./ammattisivut";
import {
  AMMATTI,
  ELAKE,
  HARRASTUS,
  isCityProduct,
  MEEMI,
  SETA,
  SUOMI,
  SUOMI_MEEMIT,
  theme,
  TONNIN_SETELI,
  TONNIN_SETELI_PATH,
} from "./themes";
import { ILMAINEN_RAJA_TEKSTI, TOIMITUSAIKA_TEKSTI, TOIMITUSMAKSU_TEKSTI } from "@/config/toimitus";
import { HINTA } from "./hintatekstit";

export { isCityProduct, TONNIN_SETELI, TONNIN_SETELI_PATH } from "./themes";
export { LANDING_PATHS, LANDING_REDIRECTS, NOT_CREATED_LANDINGS, CHRISTMAS_MENU, FATHERS_DAY_MENU } from "./landingRoutes";

export const LANDING_MIN_PRODUCTS = 8;
/** Tuoteruudukossa ja ItemListissä näytetään enintään näin monta tuotetta. */
export const LANDING_GRID_LIMIT = 48;

export type LandingGroup = "joulu" | "lahjat" | "tuotteet";

export interface LandingFaq {
  q: string;
  a: string;
}

/** Suodattimen näkemä tuote (sama muoto kuin use-products.ts ja normalizeProducts). */
export type LandingProduct = Pick<Product, "id" | "name" | "slug" | "category" | "price" | "description"> &
  Partial<Pick<Product, "humor_type">>;

export interface LandingPageDef {
  /** Polku ilman loppukauttaviivaa. */
  path: string;
  /** Lyhyt nimi linkkeihin ja murupolkuun. */
  name: string;
  group: LandingGroup;
  title: string;
  description: string;
  h1: string;
  /** 2-3 kappaletta. Ensimmäinen virke vastaa suoraan hakijan kysymykseen. */
  intro: string[];
  faqs: LandingFaq[];
  /** Muut laskeutumissivut (vähintään 3). */
  related: string[];
  /** Asiaankuuluvat tuotekategoriat (/kategoria/<slug>). */
  categories: string[];
  /** Muut sisäiset linkit (esim. ammattisivut). */
  extraLinks?: { href: string; label: string }[];
  filter: (p: LandingProduct) => boolean;
  /** Järjestys: oletuksena prioriteetti, sitten kaupunkituotteet viimeisenä. */
  sort?: "default" | "hupparit-first" | "price-desc";
  /** Sivun päätuotteet: suodattimen hyväksymistä nämä näytetään ensin (esim. teemasivun omat tuotteet). */
  featured?: (p: LandingProduct) => boolean;
  /** Nosto toiselle sivulle tuotteiden yläpuolella (esim. joulusivulta teemasivulle). */
  spotlight?: LandingSpotlight;
  /** Lahjaopas tuotteiden alla (src/data/lahjaoppaat2026.ts): otsikoidut osiot, yhteensä intron kanssa 320-480 sanaa. */
  opas?: { otsikko: string; teksti: string[] }[];
  /** Näytettävien tuotteiden enimmäismäärä (oletus LANDING_GRID_LIMIT); lahjahakusivuilla 20. */
  maxTuotteita?: number;
}

export interface LandingSpotlight {
  heading: string;
  text: string;
  links: { href: string; label: string }[];
}

// ── Suodattimen apurit ──────────────────────────────────────────────────────────

const lower = (p: LandingProduct) => `${p.name} ${p.slug}`.toLowerCase();

/**
 * Mukeja ei myydä. Tuotetasoinen sääntö (onPiilotettuTuote) piilottaa myös väärässä kategoriassa
 * olevat mukit; lisäksi varmistetaan nimen perusteella ("kahvikuppi").
 */
export const looksLikeMug = (p: LandingProduct) =>
  onPiilotettuTuote(p as Parameters<typeof onPiilotettuTuote>[0]) || /muki|kahvikuppi/.test(lower(p));


const any =
  (...fns: ((p: LandingProduct) => boolean)[]) =>
  (p: LandingProduct) =>
    fns.some((f) => f(p));

const not =
  (fn: (p: LandingProduct) => boolean) =>
  (p: LandingProduct) =>
    !fn(p);

const all =
  (...fns: ((p: LandingProduct) => boolean)[]) =>
  (p: LandingProduct) =>
    fns.every((f) => f(p));

const inCategory =
  (...cats: string[]) =>
  (p: LandingProduct) =>
    cats.includes(p.category);

const maxPrice = (eur: number) => (p: LandingProduct) => Number(p.price) <= eur;

/** Ikävuosi tuotteen nimessä: "40v", "40 ja", "40 vuotta", "40-vuotiaalle". */
const age = (n: number) => theme(new RegExp(`(^|[^0-9])${n}(v\\b|\\s|-vuotiaalle)`));
/** "40 vuotta töitä, nyt ikuinen viikonloppu" on eläketeksti, ei synttärilahja. */
const workYears = theme(/vuotta töitä/);

const OMA_TEKSTI = theme(/oma teksti/);
const PERSONOITAVA = theme(/personoitava/);
const PERSONAL = any(OMA_TEKSTI, PERSONOITAVA);
/** Personoidut tuotteet aikuiselle (ei vauvan bodya, tarraa tai lippistä). */
const PERSONAL_ADULT = all(PERSONAL, not(inCategory("bodyt", "tarrat", "pipot")));
/** Omalla tekstillä painettavat lahjat kotiin: peitto, seinätaulu, koriste. */
const OMA_KOTIIN = all(OMA_TEKSTI, inCategory("peitot", "seinataulut", "koristeet"));

// -isalle: isänpäivän tuotteet slugin mukaan (28.10.2026, data/uudet-tuotteet-2026-10-28.json).
/**
 * Isämalliston (2.11.2026, src/data/aukkomallisto2026.ts) nostot isän lahjasivuille: kahdeksan t-paitaa ensin, loput
 * mallit suodattimen kautta suosituimpien joukossa (sivuilla enintään 20 tuotetta, joten kaikkia 30 ei nosteta).
 */
const isaNostot = (...alut: string[]) => {
  const s = new Set(AUKOT_ISA_SLUGIT.filter((x) => x.includes("-t-paita-") && alut.some((a) => x.startsWith(a))));
  return (p: LandingProduct) => s.has(p.slug);
};
const ISA_UUDET_JOULU = isaNostot("isa-joka-tietaa", "isa-joka-korjaa", "isa-joka-sammuttaa", "isa-joka-grillaa", "suosikkilapsi",
  "isa-taksi", "isan-autotalli", "kysy-aidilta");
const ISA_UUDET_ISANPAIVA = isaNostot("isanpaivana", "isanpaiva-lepopaiva", "isa-joka-tietaa", "isa-joka-korjaa", "suosikkilapsi",
  "isavitsi", "isa-joka-lukee", "isaksi-2026");
const ISA = theme(/(?<![a-zåäö])isä/, /(?<![a-zåäö])iskä/, /amatimies/, /asuu yksi pomo/, /\bkalju/, /-isalle\b/);
const AITI = theme(/äiti/, /äiskä/);
const PAPPA = theme(/\bukki/, /pappa/);
const NAINEN = theme(/äiti/, /äiskä/, /slay queen/, /my boyfriend/, /swedish boys/, /fabulous/, /hopeanhohtoinen/);
// 2.11.2026: uudet olut- ja saunamallit (src/data/aukkomallisto2026.ts) myös miehen lahjasivuille.
const MIES = any(
  theme(
    /(?<![a-zåäö])isä/, /(?<![a-zåäö])iskä/, /amatimies/, /\bkalju/, /kalamies/, /kalassa/, /\bukki/, /pappa/,
    /my girlfriend/, /swedish girls/, /museokamaa/, /asuu yksi pomo/,
  ),
  UUSI_OLUT,
  UUSI_SAUNA,
);
const TYO = theme(
  /etätö/, /palaveri/, /lounastauko/, /tiimipelaaja/, /työkaveri/, /asiakaspalvelija/, /myyntimieh/,
  /paras pomo/, /työsankari/, /alalla x/, /pikkujoulu/, /kesäloma/,
);
const POMO = theme(/pomo/, /palaveri/, /tiimipelaaja/, /työsankari/, /kapteeni/, /alalla x/, /myyntimieh/, /toimitusjohtaja/);
/** Sisäpiirin huumori aikuisille kavereille. */
const KAVERI = any(
  theme(
    /oispa kaljaa/, /alkoholi/, /tonnin seteli/, /saatanan tunarit/, /ice aatana/, /viisaampi häipyy/,
    /yksi kerta vielä/, /\bkalju/, /paras ystävä ornament/,
  ),
  UUSI_OLUT,
  all(OMA_TEKSTI, inCategory("tarrat", "koristeet", "t-paidat")),
);
/** Teineille: meemit ja harrastukset ilman alkoholi- ja kirosanatekstejä. */
const TEINI = theme(
  /slay queen/, /(?<![a-zåäö])pelaaja/, /lumilautailija/, /swedish/, /tonnin seteli/, /maailman mestarit/,
  /viisaampi häipyy/,
);
const PUOLISO = any(theme(/my girlfriend/, /my boyfriend/, /lempinimi/), OMA_KOTIIN, all(OMA_TEKSTI, inCategory("hupparit", "t-paidat", "pitkahihaiset")));
const VAIMO = any(theme(/slay queen/, /äiskä/, /äiti/, /fabulous/, /hopeanhohtoinen/, /lempinimi/), OMA_KOTIIN);
/** Mummolle ja isoäidille: oma tervehdys kotiin tai vaatteeseen ja eläkeläishuumori. */
const MUMMO = any(
  all(OMA_TEKSTI, inCategory("peitot", "seinataulut", "koristeet", "t-paidat", "hupparit", "pitkahihaiset")),
  theme(/eläkeläinen/, /aamuherätys/, /kiireinen tekemään/),
);
const PAPPA_ALL = any(PAPPA, theme(/museokamaa/, /eläk/, /kalamies/, /kalassa/, /isäntä/, /pilkkijä/));
const SISKO = any(
  NAINEN,
  theme(/30v.{0,3}paranen/, /paras ystävä ornament/),
  all(OMA_TEKSTI, inCategory("tarrat", "koristeet", "t-paidat")),
);
const VELI_TEEMA = theme(
  /\bkalju/, /oispa kaljaa/, /tonnin seteli/, /amatimies/, /(?<![a-zåäö])pelaaja/, /kuntosali/, /swedish girls/,
  /ice aatana/, /saatanan tunarit/, /grillimest/, /autoharrastaja/,
);
const VELI = any(VELI_TEEMA, UUSI_OLUT, UUSI_SAUNA);
/**
 * Pikkujoulusivu (Search Console 3.11.2026: Google piti sivua kaksoiskappaleena). Vain juhlan omat mallit: pikkujoulu-,
 * tanssi-, karaoke- ja kuskipaidat sekä olutvitsit. Toimistohuumori on työkaveri- ja salaisen joulupukin sivuilla.
 */
const PIKKUJOULU = any(
  theme(/pikkujoulu/, /karaokevuoro/, /tanssin huomenna/, /tanssilattian/, /oispa kaljaa/, /yksi kerta vielä/),
  all(OMA_TEKSTI, inCategory("koristeet")),
);
/** Salaisen joulupukin lahja: alle 30 € toimistohuumoria ja pientä, ilman pikkujoulusivun juhlapaitoja. */
const SALAINEN_PUKKI = all(
  maxPrice(30),
  not(inCategory("bodyt")),
  not(theme(/pikkujoulu/)),
  any(TYO, inCategory("tarrat", "koristeet")),
);
/** Isänpäivälahja isän tyypin mukaan: kalastaja, mökkeilijä, grillaaja, eläkeläinen, isoisä, nuori isä, työmies. */
const ISA_TYYPIT = any(
  ISA,
  PAPPA,
  theme(/eläkeläi/, /eläkkeellä/),
  theme(/kalamies/, /kalassa/, /kalastaja/, /pilkkijä/, /metsästäjä/),
  theme(/mökkeilijä/, /grillimest/),
  theme(/rakennusmie/, /sähköasentaja/, /sähkömie/, /putkimie/, /maanviljelijä/),
);
/** Hauska isänpäivälahja: isän oma vitsi ja setähuumori (ei alkoholivitsejä lasten lahjaksi). */
const ISA_VITSIT = all(
  any(ISA, SETA, theme(/kala pääsi/, /huonokin päivä kalassa/, /museokamaa/, /elävä legenda/)),
  not(theme(/alkoholi/, /oispa kaljaa/)),
);
const TONNIN_SETELI_TPAITA = "/tuote/tonnin-seteli-t-paita";
const SE_OLI_TPAITA = "/tuote/se-oli-tonnin-seteli-t-paita";

/** Vauvaperhe: vauvan body ja tuoreiden vanhempien äiti- ja isäpaidat. */
const VAUVAPERHE = any(
  inCategory("bodyt"),
  theme(/vauva/, /taapero/, /super äiskä/, /maailman paras äiti/, /maailman paras isä/, /iskä ei osaa/),
);

const ANY_AGE = all(any(age(30), age(40), age(50), age(60), age(70)), not(workYears));

// ── Sivut ───────────────────────────────────────────────────────────────────────

const D = CHRISTMAS_DEADLINE_PROMISE;

const JOULU_META = jouluMetaLause();

/** Joulusivujen nosto tonnin seteli -sivulle: sivu, t-paita ja huppari. */
const tonninSeteliSpotlight = (text: string): LandingSpotlight => ({
  heading: "Se oli tonnin seteli -paidat",
  text,
  links: [
    { href: TONNIN_SETELI_PATH, label: "Kaikki tonnin seteli -paidat" },
    { href: TONNIN_SETELI_TPAITA, label: "Tonnin Seteli -t-paita" },
    { href: "/tuote/se-oli-tonnin-seteli-huppari", label: "Se oli tonnin seteli -huppari" },
  ],
});

// Black Friday -sivun päivät kampanja-asetuksista (api/_lib/vakiot.js), ei käsin kirjoitettuja päivämääriä.
const BF_ALKU = paivaLyhyt(TPAITAPARI_KAMPANJA.alku);
const BF_LOPPU = paivaLyhyt(TPAITAPARI_KAMPANJA.loppu);
const BF_JOULU_TPAIDAT = joulunTilauspaivaTyypille("t-paidat");
const BF_JOULU_TEKSTI = paivaLyhyt(BF_JOULU_TPAIDAT);
const BF_EUR = (x: number) => `${x.toFixed(2).replace(".", ",")} €`;

const PERUSSIVUT: LandingPageDef[] = [
  // ─── Joulu ───
  {
    path: "/joululahjat",
    name: "Joululahjat",
    group: "joulu",
    title: "Hauskat joululahjat 2026 | Huumorikauppa",
    description:
      `Hauskat joululahjat paitoina ja huppareina isälle, äidille, kaverille ja työkaverille. ${JOULU_META}`,
    h1: "Hauskat joululahjat 2026",
    intro: [
      "Hauska joululahja on t-paita, huppari tai personoitu tuote, jonka teksti osuu saajan omaan elämään: ikään, ammattiin, harrastukseen tai perheen sisäpiirin vitsiin. Tällä sivulla on koko joulun valikoima, ja alla olevista lahjaoppaista rajaat sen saajan tai budjetin mukaan.",
      `Tuotteet painetaan tilauksesta painokumppaneidemme tuotantolaitoksissa ja kuljetetaan sieltä Suomeen, joten joulutilauksella on takaraja. ${D}`,
      `Jos saajan koko on epävarma, valitse huppari: väljä istuvuus ei haittaa hupparissa samalla tavalla kuin t-paidassa. Toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta, joten useamman lahjan tilaaminen kerralla kannattaa.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja?",
        a: "Tuote, jonka teksti liittyy saajaan, esimerkiksi ikävuosipaita, eläkeläisen huppari tai sisäpiirin vitsi. Huumorikaupan valikoima on pääosin t-paitoja ja huppareita, ja osaan tuotteista kirjoitat oman tekstin.",
      },
      {
        q: "Milloin joululahjat pitää viimeistään tilata?",
        a: `${D} Päivä on sama kaikille tuotteille. Perustelut löytyvät sivulta Joulun viimeiset tilauspäivät.`,
      },
      {
        q: "Mitä joululahjoja saa alle 30 eurolla?",
        a: "T-paidat mahtuvat alle 30 euron budjettiin. Hupparit ovat kalliimpia, ja ne löytyvät alle 50 euron joululahjoista.",
      },
      {
        q: "Voiko joululahjan palauttaa?",
        a: "Tilauksilla on kuluttajansuojalain mukainen 14 päivän peruutusoikeus. Palautuksen postikulut maksaa asiakas, ellei tuote ole virheellinen.",
      },
      {
        q: "Onko joululahja kotimainen?",
        a: "Huumorikauppa on suomalainen verkkokauppa, ja tuotteiden tekstit ovat suomenkielistä huumoria. Tuotteet painetaan tilauksesta painokumppaneiden tuotantolaitoksissa EU:ssa ja toimitetaan sieltä Suomeen.",
      },
      {
        q: "Mistä löydän joululahjan tietylle henkilölle?",
        a: "Sivun alalaidan lahjaoppaissa valikoima on rajattu saajan mukaan: miehelle, naiselle, isälle, äidille, vaimolle, kaverille, työkaverille, teinille, mummolle, papalle ja eläkeläiselle. Budjetin mukaan rajatut sivut ovat alle 30 ja alle 50 euron joululahjat.",
      },
    ],
    related: [
      "/lahjat/joululahjaksi-miehelle",
      "/lahjat/joululahjaksi-naiselle",
      "/joululahja-isalle",
      "/joululahja-aidille",
      "/joululahja-vaimolle",
      "/joululahja-kaverille",
      "/joululahja-tyokaverille",
      "/joululahja-teinille",
      "/joululahja-mummolle",
      "/joululahja-papalle",
      "/joululahja-elakelaiselle",
      "/joululahja-miehelle-jolla-on-kaikki",
      "/lahjat/alle-30-euroa",
      "/joululahja-alle-50-euroa",
      "/lahjat/pikkujouluihin",
      "/salainen-joulupukki-lahja",
      TONNIN_SETELI_PATH,
    ],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [
      { href: "/joulun-viimeiset-tilauspaivat", label: "Joulun viimeiset tilauspäivät" },
      { href: "/blogi/hauska-joulupaita", label: "Opas: hauska joulupaita" },
      { href: "/blogi/joululahja-vanhemmille", label: "Opas: joululahja vanhemmille" },
      { href: "/blogi/hauska-joululahja-ystavalle", label: "Opas: hauska joululahja ystävälle" },
      { href: "/blogi/joululahja-opiskelijalle", label: "Opas: joululahja opiskelijalle" },
    ],
    spotlight: tonninSeteliSpotlight(
      "Joululahja kaverille, joka tuntee meemin: se oli tonnin seteli. ja Tonnin Seteli t-paitana ja huppareina.",
    ),
    filter: (p) => !isCityProduct(p) && p.category !== "bodyt",
  },
  {
    path: "/lahjat/joululahjaksi-miehelle",
    name: "Joululahjat miehelle",
    group: "joulu",
    title: "Hauskat joululahjat miehelle 2026 | Huumorikauppa",
    description:
      `Joululahja miehelle huumorilla: Isäntä-, KALAMIES-, Amatimies- ja Kalju-paidat sekä hupparit. ${JOULU_META}`,
    h1: "Hauskat joululahjat miehelle",
    intro: [
      "Hauska joululahja miehelle on huppari tai t-paita, jonka teksti kertoo jotain hänestä itsestään: kalastus, kalju, kotitalon isäntä tai lapsenlasten ukki.",
      "Jouluna huppari on käytännöllisempi kuin t-paita, koska sitä käytetään talvella sisällä ja ulkona. Siksi tällä sivulla hupparit näkyvät ensin. Jos mies on isä tai isoisä, isän ja papan joululahjasivuilla valikoima on rajattu tarkemmin.",
      `${D} Vähintään ${ILMAINEN_RAJA_TEKSTI} euron tilaukset, esimerkiksi kaksi hupparia, toimitetaan ilman toimituskuluja.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja miehelle?",
        a: "Huppari tai t-paita, jonka teksti liittyy miehen harrastukseen, ikään tai rooliin kotona. Valikoimassa on esimerkiksi Isäntä-, Kalju-, Amatimies- ja KALAMIES-tuotteet.",
      },
      {
        q: "Huppari vai t-paita joululahjaksi?",
        a: "Huppari on talvella käytössä useammin, ja väljä istuvuus antaa anteeksi, jos koko ei osu täsmälleen. T-paita on edullisempi ja sopii, jos lahja on osa isompaa pakettia.",
      },
      {
        q: "Mitä antaa miehelle, jolla on jo kaikkea?",
        a: "Personoitavan tuotteen, johon kirjoitetaan hänen lempinimensä tai oma tekstinsä. Ne on koottu sivulle Joululahja miehelle, jolla on kaikki.",
      },
      {
        q: "Ehtiikö tilaus jouluksi?",
        a: `${D}`,
      },
    ],
    related: [
      "/joululahjat",
      "/joululahja-isalle",
      "/joululahja-miehelle-jolla-on-kaikki",
      "/joululahja-papalle",
      "/setamiespaidat",
      "/hauskat-lahjat-miehelle",
    ],
    categories: ["hupparit", "t-paidat"],
    filter: MIES,
    sort: "hupparit-first",
  },
  {
    path: "/lahjat/joululahjaksi-naiselle",
    name: "Joululahjat naiselle",
    group: "joulu",
    title: "Hauskat joululahjat naiselle 2026 | Huumorikauppa",
    description:
      `Joululahja naiselle: Super äiskä, slay queen ja ikävuosipaidat, hupparit sekä omalla tekstillä painettu koriste. ${JOULU_META}`,
    h1: "Hauskat joululahjat naiselle",
    intro: [
      "Hauska joululahja naiselle on tuote, jonka teksti sopii hänen elämäntilanteeseensa: äidille Super äiskä -huppari, ystävälle slay queen ja pyöreitä vuosia täyttävälle ikävuosipaita.",
      "Jos haluat lahjaan perheen oman jutun, valitse Oma teksti/kuva -tuote ja kirjoita teksti tai kuvatoive tuotesivulla. Samaa tuotetta on koristeena, hupparina, pitkähihaisena ja paitana.",
      `${D} Tarkemmin rajatut oppaat äidille, vaimolle ja mummolle löydät sivun alalaidasta.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja naiselle?",
        a: "Tuote, jonka teksti on saajan puolella. Äidille sopii Super äiskä -huppari, pyöreitä vuosia täyttävälle ikävuosipaita ja ystävälle oma tekstipainatus.",
      },
      {
        q: "Voiko lahjaan painattaa oman tekstin?",
        a: "Voi. Oma teksti/kuva -tuotteissa kirjoitat tekstin tai kuvatoiveen tuotesivun kenttään ennen ostoskoriin lisäämistä, enintään 200 merkkiä.",
      },
      {
        q: "Mikä joululahja sopii äidille?",
        a: "Äidille on oma oppaansa, Joululahja äidille, jossa valikoima on rajattu äiti-aiheisiin ja personoitaviin tuotteisiin.",
      },
      {
        q: "Milloin tilaus on tehtävä, jotta se ehtii jouluksi?",
        a: `${D}`,
      },
    ],
    related: [
      "/joululahjat",
      "/joululahja-aidille",
      "/joululahja-vaimolle",
      "/joululahja-mummolle",
      "/hauskat-lahjat-naiselle",
      "/lahjat/siskolle",
    ],
    categories: ["hupparit", "t-paidat"],
    filter: any(NAINEN, OMA_KOTIIN),
    sort: "hupparit-first",
  },
  {
    path: "/joululahja-miehelle-jolla-on-kaikki",
    name: "Miehelle, jolla on kaikki",
    group: "joulu",
    title: "Joululahja miehelle, jolla on kaikki | Huumorikauppa",
    description:
      `Joululahja miehelle, jolla on jo kaikkea: personoitu paita, huppari tai koriste hänen omalla tekstillään. ${JOULU_META}`,
    h1: "Joululahja miehelle, jolla on kaikki",
    intro: [
      "Miehelle, jolla on jo kaikkea, kannattaa antaa tuote, jota ei voi ostaa valmiina: personoitu paita tai huppari hänen nimellään, lempinimellään tai teidän omalla vitsillänne.",
      "Valmiita personoitavia pohjia ovat esimerkiksi Elävä legenda, Kapteeni, Harrastusmestari ja Alalla X vuotta, joihin vaihdat oman tekstin. Vapaampi vaihtoehto on Oma teksti/kuva, johon kirjoitat tuotesivulla haluamasi tekstin tai kuvatoiveen.",
      `Personoitu tuote tehdään vasta tilauksesi tekstin pohjalta, joten varaa aikaa. ${D}`,
    ],
    faqs: [
      {
        q: "Mitä antaa joululahjaksi miehelle, jolla on jo kaikkea?",
        a: "Personoidun tuotteen, jossa on hänen nimensä, lempinimensä tai harrastuksensa. Sellaista hänellä ei ole, koska se tehdään vasta tilauksesta.",
      },
      {
        q: "Millaisia personoitavia tuotteita on?",
        a: "T-paitoja valmiilla pohjilla, kuten Elävä legenda, Kapteeni, Harrastusmestari ja Lempinimi, sekä Oma teksti/kuva -tuotteita paitana, hupparina ja pitkähihaisena.",
      },
      {
        q: "Kuinka teksti lisätään?",
        a: "Kirjoita teksti tai kuvatoive tuotesivun kenttään ennen kuin lisäät tuotteen ostoskoriin. Kenttään mahtuu 200 merkkiä, ja toive kulkee tilauksen mukana.",
      },
      {
        q: "Entä jos en keksi tekstiä?",
        a: "Valitse valmis tekstipaita hänen harrastuksensa tai ikänsä mukaan. Harrastuspaidat ovat sivulla Hauskat lahjat harrastajalle.",
      },
    ],
    related: [
      "/lahjat/joululahjaksi-miehelle",
      "/joululahja-isalle",
      "/lahjat/harrastajalle",
      "/lahjat/50-vuotiaalle-miehelle",
      TONNIN_SETELI_PATH,
    ],
    categories: ["t-paidat", "hupparit"],
    spotlight: tonninSeteliSpotlight(
      "Valmis vitsi personoinnin sijaan: se oli tonnin seteli -paita miehelle, joka muistelee menetettyjä rahojaan joka illanvietossa.",
    ),
    filter: PERSONAL_ADULT,
  },
  {
    path: "/joululahja-isalle",
    name: "Joululahja isälle",
    group: "joulu",
    title: "Hauska joululahja isälle 2026 | Huumorikauppa",
    description:
      `Joululahja isälle huumorilla: Isäntä-, Amatimies-, Kalju- ja iskä-paidat sekä hupparit. ${JOULU_META}`,
    h1: "Hauska joululahja isälle",
    intro: [
      "Hauska joululahja isälle on paita tai huppari, jossa isän oma rooli on tekstinä: talon isäntä, kaiken itse korjaava iskä tai kotitalouden pomo.",
      "Isälle, jolla on jo kaikkea, valikoimassa on personoitava isä-paita, johon lisätään oma teksti. Jos isä on myös isoisä, papan joululahjasivulla ovat ukki- ja pappa-tuotteet.",
      `Talvella huppari on isällä käytössä useammin kuin t-paita. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja isälle?",
        a: "Paita tai huppari, jonka teksti kuvaa isää, esimerkiksi Isäntä, Amatimies, Kalju tai Jos iskä ei osaa korjata sitä. Ne sopivat isälle, joka nauraa itselleenkin.",
      },
      {
        q: "Mitä antaa isälle, jolla on jo kaikkea?",
        a: "Personoitavan paidan, johon lisätään oma teksti, tai harrastusaiheisen paidan. Harrastuspaidat on koottu sivulle Hauskat lahjat harrastajalle.",
      },
      {
        q: "Sopiiko sama lahja isänpäivään?",
        a: "Sopii. Isänpäivä on sunnuntaina 8.11.2026, ja isänpäivän ideat ovat sivuilla Isänpäivälahja isän tyypin mukaan ja Hauska isänpäivälahja.",
      },
      {
        q: "Mitä jos en tiedä isän kokoa?",
        a: "Valitse huppari, sillä väljempi istuvuus ei haittaa hupparissa. Tilauksilla on 14 päivän peruutusoikeus.",
      },
    ],
    related: [
      "/joululahjat",
      "/isanpaivalahja",
      "/hauska-isanpaivalahja",
      "/joululahja-papalle",
      "/joululahja-miehelle-jolla-on-kaikki",
      "/setamiespaidat",
      "/lahjat/joululahjaksi-miehelle",
      TONNIN_SETELI_PATH,
    ],
    categories: ["hupparit", "t-paidat"],
    spotlight: tonninSeteliSpotlight(
      "Isälle, joka kertoo joulupöydässä saman tarinan rahasta, joka vain katosi: se oli tonnin seteli -huppari tai -t-paita.",
    ),
    filter: ISA,
    featured: ISA_UUDET_JOULU,
    sort: "hupparit-first",
  },
  {
    path: "/joululahja-aidille",
    name: "Joululahja äidille",
    group: "joulu",
    title: "Hauska joululahja äidille 2026 | Huumorikauppa",
    description:
      `Joululahja äidille: Super äiskä- ja äiti-aiheiset hupparit ja t-paidat sekä omalla tekstillä painettu koriste. ${JOULU_META}`,
    h1: "Hauska joululahja äidille",
    intro: [
      "Hauska joululahja äidille on äiti-aiheinen huppari tai t-paita, esimerkiksi Super äiskä, jota hän käyttää kotona ja ulkona koko talven.",
      "T-paita on hupparia edullisempi, ja huppari on lämpimämpi talvilahja. Jos haluat lahjaan perheen oman jutun, valitse Oma teksti/kuva -tuote ja kirjoita tuotesivulla teksti tai kuvatoive.",
      `Äidille, jolla on jo kaikkea, omalla tekstillä painettu paita tai huppari on lahja, jota hänellä ei vielä ole. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja äidille?",
        a: "Äiti-aiheinen huppari tai t-paita, esimerkiksi Super äiskä tai äiti-palkintoaiheinen paita. Niitä käytetään arjessa eikä vain joulupäivänä.",
      },
      {
        q: "Löytyykö edullinen joululahja äidille?",
        a: "T-paidat ovat huppareita edullisempia ja mahtuvat alle 30 euron budjettiin. Muut alle 30 euron lahjat ovat sivulla Hauskat lahjat alle 30 euroa.",
      },
      {
        q: "Mitä antaa äidille, jolla on kaikkea?",
        a: "Omalla tekstillä painetun tuotteen, esimerkiksi paidan, hupparin tai koristeen. Kirjoitat tekstin tai kuvatoiveen tuotesivulla.",
      },
      {
        q: "Ehtiikö lahja jouluaatoksi?",
        a: `${D}`,
      },
    ],
    related: [
      "/joululahjat",
      "/lahjat/joululahjaksi-naiselle",
      "/joululahja-vaimolle",
      "/joululahja-mummolle",
      "/lahjat/alle-30-euroa",
    ],
    categories: ["hupparit", "t-paidat"],
    filter: any(AITI, all(OMA_TEKSTI, inCategory("peitot", "seinataulut", "koristeet", "t-paidat", "hupparit", "pitkahihaiset"))),
  },
  {
    path: "/joululahja-vaimolle",
    name: "Joululahja vaimolle",
    group: "joulu",
    title: "Hauska joululahja vaimolle 2026 | Huumorikauppa",
    description:
      `Joululahja vaimolle: slay queen- ja äiskä-hupparit, ikävuosipaidat ja omalla tekstillä painettu koriste. ${JOULU_META}`,
    h1: "Hauska joululahja vaimolle",
    intro: [
      "Hyvä joululahja vaimolle on tuote, jossa on teidän oma juttunne: omalla tekstillä painettu huppari, paita tai koriste, tai valmis teksti kuten slay queen.",
      "Jos vaimo on lasten äiti, Super äiskä -huppari on lahja, jonka voi antaa myös lasten nimissä. Pyöreitä vuosia täyttävälle sopii ikävuosipaita, esimerkiksi 40 ja fabulous tai 50 ja hopeanhohtoinen (vain hiukset).",
      `Huumorilahja vaimolle toimii, kun vitsi on hänen kanssaan eikä hänen kustannuksellaan: valitse teksti, jonka hän pukisi itsekin päälleen. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hyvä joululahja vaimolle?",
        a: "Personoitu paita tai huppari teidän omalla tekstillänne, tai valmis teksti kuten slay queen tai Super äiskä.",
      },
      {
        q: "Millainen huumori sopii vaimon lahjaan?",
        a: "Teksti, joka kehuu tai jonka hän ottaisi itse käyttöön. Ikävitsit kannattaa valita vain, jos hän vitsailee iästään itsekin.",
      },
      {
        q: "Voinko kirjoittaa lahjaan oman tekstin?",
        a: "Voit. Oma teksti/kuva -tuotteissa ja Lempinimi-paidassa kirjoitat tekstin tuotesivun kenttään, enintään 200 merkkiä.",
      },
      {
        q: "Milloin tilaus on viimeistään tehtävä?",
        a: `${D}`,
      },
    ],
    related: [
      "/lahjat/puolisolle",
      "/joululahja-aidille",
      "/lahjat/joululahjaksi-naiselle",
      "/lahjat/50-vuotiaalle-naiselle",
    ],
    categories: ["hupparit", "t-paidat"],
    filter: VAIMO,
  },
  {
    path: "/joululahja-kaverille",
    name: "Joululahja kaverille",
    group: "joulu",
    title: "Hauska joululahja kaverille 2026 | Huumorikauppa",
    description:
      `Joululahja kaverille: se oli tonnin seteli, oispa kaljaa ja Saatanan Tunarit -paidat sekä koristeet. ${JOULU_META}`,
    h1: "Hauska joululahja kaverille",
    intro: [
      "Hauska joululahja kaverille on paita tai pikkulahja, jonka vitsi on teille yhteinen: meemi, lausahdus tai juttu, jota kukaan muu ei ymmärrä.",
      "Pieneksi joululahjaksi kaverille sopii koriste, isommaksi t-paita tai huppari. Valmiita tekstejä ovat esimerkiksi se oli tonnin seteli ja oispa kaljaa, ja oman sisäpiirin vitsin saat Oma teksti/kuva -tuotteeseen.",
      `Jos annatte lahjat pikkujouluissa, katso myös pikkujoululahjat. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja kaverille?",
        a: "Paita tai pikkulahja, jonka vitsi on teidän yhteinen, esimerkiksi meemiteksti tai oma sisäpiirin lausahdus t-paidassa.",
      },
      {
        q: "Mikä on pieni joululahja kaverille?",
        a: "Koriste. Se on t-paitaa edullisempi, ja Oma teksti/kuva -koristeeseen saa oman vitsin.",
      },
      {
        q: "Mitä antaa läheisimmälle ystävälle?",
        a: "Oman tekstin paidan tai hupparin, johon painetaan teidän oma vitsinne, tai ystävä-aiheisen keraamisen koristeen.",
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/lahja-kaverille", "/lahjat/pikkujouluihin", "/meemipaidat", "/salainen-joulupukki-lahja", TONNIN_SETELI_PATH],
    categories: ["t-paidat", "hupparit"],
    filter: KAVERI,
    sort: "hupparit-first",
  },
  {
    path: "/joululahja-tyokaverille",
    name: "Joululahja työkaverille",
    group: "joulu",
    title: "Hauska joululahja työkaverille 2026 | Huumorikauppa",
    description:
      `Joululahja työkaverille toimistohuumorilla: palaveri-, lounastauko-, etätyö- ja tiimipelaaja-paidat. ${JOULU_META}`,
    h1: "Hauska joululahja työkaverille",
    intro: [
      "Hauska joululahja työkaverille on toimistohuumoria, joka naurattaa koko työporukkaa eikä osu kehenkään henkilökohtaisesti: palaverit, lounastauko, etätyö ja tiimityö.",
      `Paitojen tekstit, kuten Tämäkin olisi voinut olla sähköposti tai Tärkeintä työssä on lounastauko, nauravat työlle eivätkä työkaverille. Jos lahjoja ostetaan koko tiimille, toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      `Jos lahjat jaetaan pikkujouluissa, katso myös pikkujoululahjat ja salaisen joulupukin lahjat. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja työkaverille?",
        a: "Toimistohuumori, joka nauraa työlle eikä työkaverille: palaverit, lounastauko, etätyö ja tiimityö. Valikoimassa ne ovat t-paitoja ja huppareita.",
      },
      {
        q: "Mikä on pieni joululahja työkaverille?",
        a: "Koriste on t-paitaa edullisempi. Siihen saa oman tekstin, esimerkiksi tiimin sisäisen vitsin.",
      },
      {
        q: "Voiko lahjat tilata koko tiimille kerralla?",
        a: `Voi. Lisää tuotteet ja koot samaan ostoskoriin. Toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Mitä huumoria kannattaa välttää työkaverin lahjassa?",
        a: "Ulkonäköön, ikään tai alkoholiin liittyviä vitsejä. Työpaikalle sopivat tekstit, jotka koko porukka voi lukea ääneen.",
      },
    ],
    related: ["/joululahjat", "/lahjat/tyokaverille", "/lahjat/pikkujouluihin", "/salainen-joulupukki-lahja", "/lahjat/pomolle"],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [
      { href: "/blogi/joululahja-tyontekijoille", label: "Opas: joululahja työntekijöille" },
    ],
    filter: any(TYO, UUSI_AMMATTI, all(OMA_TEKSTI, inCategory("tarrat", "koristeet"))),
    featured: theme(/pikkujoulu/, /kesäloma/, /lounastauko/),
    sort: "hupparit-first",
  },
  {
    path: "/lahjat/pomolle",
    name: "Lahja pomolle",
    group: "joulu",
    title: "Lahja pomolle: tiimin yhteislahja | Huumorikauppa",
    description:
      "Lahja pomolle tiimin nimissä: Toimitusjohtaja. Myös siivooja, palaveripaita ja personoitava Kapteeni-paita. Näin valitset vitsin, joka ei loukkaa.",
    h1: "Hauska lahja pomolle",
    intro: [
      "Hauska lahja pomolle on paita, jossa vitsi kohdistuu pomon rooliin eikä häneen henkilönä: pomo itse, palaverit, tiimityö tai kapteenin paikka.",
      "Turvallinen valinta on teksti, jonka pomo voi näyttää muulle tiimille, kuten Tämäkin olisi voinut olla sähköposti tai Tiimipelaaja, vaikka tiimi ei pelaa. Yrittäjäpomolle sopii Toimitusjohtaja. Myös siivooja. Personoitavaan Kapteeni- tai Alalla X vuotta -paitaan kirjoitetaan tiimin oma teksti.",
      `Joululahjan pomolle voi antaa koko tiimin nimissä, jolloin huppari on jaettuna kohtuullinen yhteislahja. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja pomolle?",
        a: "Paita, jonka vitsi koskee pomon roolia, kuten Toimitusjohtaja. Myös siivooja tai personoitava Kapteeni-paita. Henkilökohtaiset vitsit kannattaa jättää pois.",
      },
      {
        q: "Sopiiko huumorilahja pomolle?",
        a: "Sopii, kun teksti nauraa työelämälle yleisesti. Palaveri- ja tiimipelaajapaidat ovat tekstejä, jotka voi antaa koko tiimin edessä.",
      },
      {
        q: "Mikä on hyvä joululahja pomolle?",
        a: `Tiimin yhteislahja, esimerkiksi huppari tai personoitu paita tiimin omalla tekstillä. ${D}`,
      },
      {
        q: "Voiko paitaan painaa tiimin nimen?",
        a: "Voi. Personoitavissa paidoissa, kuten Kapteeni ja Alalla X vuotta, kirjoitat oman tekstin tuotesivulla.",
      },
    ],
    related: ["/joululahja-tyokaverille", "/lahjat/tyokaverille", "/lahjat/pikkujouluihin", "/ammattipaidat"],
    categories: ["t-paidat", "hupparit"],
    opas: [
      {
        otsikko: "Näin tiimi valitsee pomolle sopivan vitsin",
        teksti: [
          "Pomolle annettu lahja avataan yleensä muiden edessä, joten tekstin pitää toimia myös silloin, kun koko tiimi lukee sen. Helpoin tapa on kysyä, voisiko pomo itse kertoa saman vitsin palaverissa. Jos voisi, teksti on turvallinen.",
          "Rooliin kohdistuvat tekstit toimivat, koska ne nauravat työlle eivätkä ihmiselle: Maailman paras pomo itse sanoo leikittelee tittelillä, Tämäkin olisi voinut olla sähköposti kokouksilla ja Toimitusjohtaja. Myös siivooja pienen yrityksen arjella. Ulkonäköön, ikään tai yksityiselämään liittyvät vitsit kannattaa jättää kaveriporukan lahjoihin.",
        ],
      },
      {
        otsikko: "Yhteislahja: kuka maksaa ja mitä se maksaa",
        teksti: [
          "T-paita maksaa 27,90 € ja huppari 52,90 €. Viiden hengen tiimissä huppari on noin 11 € henkeä kohden. Kun samaan tilaukseen lisää toisen tuotteen, esimerkiksi oman paidan tiimin jäsenelle, toimitus on ilmainen.",
          "Personoitavaan Kapteeni- tai Legendaarinen työsankari -paitaan voi kirjoittaa pomon nimen tai tiimin oman sisäpiirin lauseen. Kirjoita teksti tuotesivulle ennen kuin lisäät paidan ostoskoriin. Omalla tekstillä tehtyä tuotetta ei voi palauttaa, joten tarkista oikeinkirjoitus kahteen kertaan.",
        ],
      },
      {
        otsikko: "Läksiäiset, merkkipäivät ja joulu",
        teksti: [
          "Läksiäisiin sopii Alalla X vuotta -paita, johon kirjoitetaan pomon vuodet talossa. Joululahjaksi tiimi valitsee usein hupparin, koska sitä käytetään talvella myös vapaa-ajalla. Jos lahja annetaan pikkujouluissa, katso myös pikkujoululahjat, joissa on juhlan omat mallit.",
        ],
      },
    ],
    filter: POMO,
  },
  {
    path: "/joululahja-mummolle",
    name: "Joululahja mummolle",
    group: "joulu",
    title: "Hauska joululahja mummolle 2026 | Huumorikauppa",
    description:
      `Joululahja mummolle: omalla tekstillä painettu koriste sekä eläkeläisen huumoripaidat ja hupparit. ${JOULU_META}`,
    h1: "Joululahja mummolle",
    intro: [
      "Hyvä joululahja mummolle on tuote, jossa on lastenlasten oma tervehdys: omalla tekstillä painettu huppari, paita tai koriste.",
      "Eläkkeellä olevalle mummolle sopivat myös eläkeläishuumorin paidat ja hupparit, kuten Eläkeläinen, aamuherätys vapaaehtoinen tai Eläkkeellä, kiireinen tekemään ei mitään. Tekstit eivät ole sukupuolisidonnaisia.",
      `Oma teksti/kuva -tuotteissa kirjoitat tuotesivulla tekstin tai kuvatoiveen, esimerkiksi lastenlasten nimet. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hyvä joululahja mummolle?",
        a: "Tuote, jossa on lastenlasten oma teksti, kuten omalla tekstillä painettu paita tai huppari. Eläkkeellä olevalle mummolle sopivat myös eläkeläisaiheiset paidat.",
      },
      {
        q: "Mitä antaa mummolle, jolla on jo kaikkea?",
        a: "Personoidun tuotteen. Lastenlasten nimillä ei ole valmiita tuotteita, joten oma teksti on hyvä valinta.",
      },
      {
        q: "Sopivatko eläkeläispaidat naisille?",
        a: "Sopivat. Tekstit eivät ole sukupuolisidonnaisia, joten ne käyvät mummolle yhtä hyvin kuin papalle.",
      },
      {
        q: "Kuinka kirjoitan tekstin personoituun lahjaan?",
        a: "Valitse Oma teksti/kuva -tuote ja kirjoita teksti tai kuvatoive tuotesivun kenttään ennen ostoskoriin lisäämistä, enintään 200 merkkiä.",
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/lahjat/isoaidille", "/joululahja-papalle", "/joululahja-aidille", "/lahjat/70-vuotiaalle"],
    categories: ["hupparit", "t-paidat"],
    filter: MUMMO,
    sort: "hupparit-first",
  },
  {
    path: "/joululahja-papalle",
    name: "Joululahja papalle",
    group: "joulu",
    title: "Hauska joululahja papalle ja ukille | Huumorikauppa",
    description:
      `Joululahja papalle tai ukille: ukki- ja pappa-paidat, eläkeläisen hupparit, Museokamaa ja kalastusaiheiset paidat. ${JOULU_META}`,
    h1: "Hauska joululahja papalle",
    intro: [
      "Hauska joululahja papalle on paita tai huppari, jossa lukee ukki tai pappa, tai teksti hänen harrastuksestaan ja eläkepäivistään.",
      "Ukki- ja pappa-tekstit sopivat lahjaksi lastenlasten nimissä. Eläkkeellä olevalle papalle on lisäksi Museokamaa-, Eläkeläinen- ja Olen eläkkeellä -tuotteita, ja kalastavalle papalle KALAMIES-paita.",
      `Talvella huppari on papalla käytössä useammin kuin t-paita. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja papalle?",
        a: "Ukki- tai pappa-teksti paidassa tai hupparissa, tai eläkepäiviin liittyvä huumoripaita kuten Museokamaa.",
      },
      {
        q: "Mikä sopii ukille, joka kalastaa?",
        a: "KALAMIES-paita ja Huonokin päivä kalassa -paita tai -huppari. Lisää harrastuspaitoja on sivulla Hauskat lahjat harrastajalle.",
      },
      {
        q: "Voiko lahjan antaa lastenlasten nimissä?",
        a: "Voi. Ukki- ja pappa-tekstit sopivat siihen sellaisenaan, ja personoitavaan paitaan voit kirjoittaa lastenlasten nimet.",
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/lahjat/isoisalle", "/joululahja-mummolle", "/joululahja-isalle", "/elakelahjat"],
    categories: ["hupparit", "t-paidat"],
    filter: PAPPA_ALL,
    sort: "hupparit-first",
  },
  {
    path: "/joululahja-elakelaiselle",
    name: "Joululahja eläkeläiselle",
    group: "joulu",
    title: "Hauska joululahja eläkeläiselle 2026 | Huumorikauppa",
    description:
      `Joululahja eläkeläiselle: Olen eläkkeellä, 100% Eläkeläinen ja muut eläkeläishuumorin hupparit ja paidat. ${JOULU_META}`,
    h1: "Hauska joululahja eläkeläiselle",
    intro: [
      "Hauska joululahja eläkeläiselle on huppari tai paita, joka nauraa eläkepäivien vapaudelle: aamuherätys on vapaaehtoinen ja kalenteri täynnä ei mitään.",
      "Talvella huppari on eläkeläiselle käytännöllisempi kuin t-paita, joten tällä sivulla hupparit näkyvät ensin. Eläketekstit eivät ole sukupuolisidonnaisia, joten sama lahja käy eläkkeellä olevalle miehelle ja naiselle, mummolle ja papalle.",
      `Jos saaja jää eläkkeelle vasta ensi vuonna, katso myös eläkelahjat eläkejuhliin. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja eläkeläiselle?",
        a: "Eläkeläishuumorin huppari tai paita, esimerkiksi Olen eläkkeellä, 100% Eläkeläinen tai Eläkkeellä, kiireinen tekemään ei mitään.",
      },
      {
        q: "Huppari vai t-paita eläkeläiselle jouluksi?",
        a: "Huppari, jos lahja on käytössä talvella. Väljä istuvuus antaa myös anteeksi, jos koko ei osu täsmälleen. T-paita on edullisempi vaihtoehto.",
      },
      {
        q: "Sopiiko sama lahja eläkkeellä olevalle naiselle ja miehelle?",
        a: "Sopii. Eläketekstit eivät ole sukupuolisidonnaisia. Mummolle ja papalle on lisäksi omat joululahjasivut.",
      },
      {
        q: "Mitä toimitus maksaa?",
        a: `Yhden tuotteen alle ${ILMAINEN_RAJA_TEKSTI} euron tilauksessa toimitus maksaa ${TOIMITUSMAKSU_TEKSTI} euroa, ja toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/joululahjat", "/joululahja-papalle", "/joululahja-mummolle", "/elakelahjat", "/lahjat/70-vuotiaalle"],
    categories: ["hupparit", "t-paidat"],
    filter: all(ELAKE, not(inCategory("bodyt"))),
    sort: "hupparit-first",
  },
  {
    path: "/joululahja-teinille",
    name: "Joululahja teinille",
    group: "joulu",
    title: "Hauska joululahja teinille 2026 | Huumorikauppa",
    description:
      `Joululahja teinille: meemipaidat kuten se oli tonnin seteli ja slay queen sekä pelaajan ja lumilautailijan paidat. ${JOULU_META}`,
    h1: "Hauska joululahja teinille",
    intro: [
      "Hauska joululahja teinille on meemi tai lausahdus, jonka hän tunnistaa itse, esimerkiksi se oli tonnin seteli, slay queen tai pelaajan Just One More Level.",
      "Teini valitsee vaatteensa tarkasti, joten huppari on paitaa varmempi lahja: sitä käytetään koulussa ja kotona. Tämän sivun valikoimasta on rajattu pois alkoholiin ja kirosanoihin liittyvät tekstit.",
      `Jos et tiedä, mikä meemi on teinin porukassa ajankohtainen, kysy sisarukselta ennen tilausta. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska joululahja teinille?",
        a: "Meemipaita tai -huppari, jonka teini tunnistaa, kuten se oli tonnin seteli tai slay queen, tai harrastukseen liittyvä paita pelaajalle tai lumilautailijalle.",
      },
      {
        q: "Sopivatko tuotteet nuorelle teinille?",
        a: "Tämän sivun tuotteista on rajattu pois alkoholi- ja kirosanatekstit, joten ne sopivat myös nuoremmalle teinille.",
      },
      {
        q: "Huppari vai t-paita teinille?",
        a: "Huppari on käytössä ympäri vuoden, ja väljä istuvuus sopii useammalle. T-paita on edullisempi.",
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/meemipaidat", "/joululahja-kaverille", "/lahjat/harrastajalle", "/joululahja-alle-50-euroa"],
    categories: ["hupparit", "t-paidat"],
    filter: TEINI,
    sort: "hupparit-first",
  },
  {
    path: "/lahjat/alle-30-euroa",
    name: "Lahjat alle 30 €",
    group: "joulu",
    title: "Lahjat alle 30 euroa: hauskat t-paidat | Huumorikauppa",
    description:
      `Lahjat alle 30 eurolla: hauskat t-paidat valmiilla tai omalla tekstillä. ${JOULU_META}`,
    h1: "Lahjat alle 30 euroa",
    intro: [
      "Alle 30 eurolla saat Huumorikaupasta hauskan t-paidan tai koristeen: kaikki tämän sivun tuotteet maksavat enintään 30 euroa. Koko valikoima ilman hintarajaa on sivulla hauskat lahjat.",
      "Alle 20 euron lahjaksi sopii koriste. Alle 20 euron lahjat on koottu tälle samalle sivulle.",
      `Pieni joululahja miehelle tai naiselle löytyy t-paidoista: valitse teksti saajan iän, ammatin tai harrastuksen mukaan. ${D}`,
    ],
    faqs: [
      {
        q: "Mitä hauskaa saa alle 30 eurolla?",
        a: "T-paidan tai koristeen. Kaikki tämän sivun tuotteet maksavat enintään 30 euroa.",
      },
      {
        q: "Löytyykö hauska lahja alle 20 euroa?",
        a: "Koriste maksaa alle 20 euroa, ja siihen saa myös oman tekstin.",
      },
      {
        q: "Onko alle 10 euron joululahjoja?",
        a: "Alle 20 euron lahjoja ovat koristeet, joihin kirjoitat oman tekstin tuotesivulla.",
      },
      {
        q: "Mitä toimitus maksaa?",
        a: `Yhden tuotteen alle ${ILMAINEN_RAJA_TEKSTI} euron tilauksessa toimitus maksaa ${TOIMITUSMAKSU_TEKSTI} euroa, ja toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta. Useampi pieni lahja samassa tilauksessa jakaa toimituskulun.`,
      },
    ],
    related: ["/joululahjat", "/joululahja-alle-50-euroa", "/lahjat/pikkujouluihin", "/salainen-joulupukki-lahja", "/joululahja-kaverille"],
    categories: ["t-paidat", "hupparit"],
    filter: maxPrice(30),
    // Johdannon mukaan: ikä-, ammatti- ja harrastuspaidat ensin (erottaa sivun t-paitakategoriasta).
    featured: any(ANY_AGE, AMMATTI, HARRASTUS),
    sort: "price-desc",
  },
  {
    path: "/joululahja-alle-50-euroa",
    name: "Joululahjat alle 50 €",
    group: "joulu",
    title: "Joululahja alle 50 €: hupparit ja paidat | Huumorikauppa",
    description:
      `Joululahja alle 50 eurolla: hauskat hupparit ja t-paidat sekä omalla tekstillä painettu koriste. ${JOULU_META}`,
    h1: "Joululahjat alle 50 euroa",
    intro: [
      "Alle 50 eurolla saat hauskan hupparin, joka on talvella t-paitaa käytännöllisempi joululahja, tai t-paidan ja pienen lisälahjan yhdessä.",
      "Hupparit maksavat 30 ja 50 euron välillä, ja ne näkyvät tällä sivulla ensin. 50 euron budjettiin mahtuvat myös t-paita ja koriste yhdessä.",
      `Kahden hupparin tilaus ylittää ${ILMAINEN_RAJA_TEKSTI} euron rajan, jolloin toimitus on ilmainen. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hyvä joululahja alle 50 euroa?",
        a: "Hauska huppari. Se mahtuu 50 euron budjettiin ja on talvella käytössä useammin kuin t-paita.",
      },
      {
        q: "Mitä muuta kuin vaatteita saa alle 50 eurolla?",
        a: "Omalla tekstillä painetun koristeen.",
      },
      {
        q: "Saako ilmaisen toimituksen?",
        a: `Toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta, eli kaksi hupparia samassa tilauksessa ylittää rajan.`,
      },
      {
        q: "Milloin joululahja on viimeistään tilattava?",
        a: `${D}`,
      },
    ],
    related: ["/lahjat/alle-30-euroa", "/joululahjat", "/salainen-joulupukki-lahja", "/joululahja-isalle"],
    categories: ["hupparit", "t-paidat"],
    filter: all(maxPrice(50), not(inCategory("bodyt"))),
    // Perheen joululahjahupparit (isä, äiti, pappa, eläkeläinen) ensin: erottaa sivun hupparikategoriasta.
    featured: all(inCategory("hupparit"), any(ISA, AITI, PAPPA, ELAKE)),
    sort: "price-desc",
  },
  {
    path: "/lahjat/pikkujouluihin",
    name: "Pikkujoululahjat",
    group: "joulu",
    title: "Pikkujoululahjat ja pikkujoulupaidat 2026 | Huumorikauppa",
    description:
      "Pikkujoululahjat ja juhlan omat paidat: Muistan osittain, Karaokevuoro varattu jo syyskuussa, Pikkujoulujen nimetty kuski ja koriste omalla tekstillä.",
    h1: "Hauskat pikkujoululahjat ja pikkujoulupaidat",
    intro: [
      "Hauska pikkujoululahja on paita tai koriste, jonka vitsi syntyy itse juhlasta: tanssilattiasta, karaokesta, illan kuskista tai siitä, mitä muistetaan seuraavana aamuna.",
      "Tämän sivun mallit on tehty pikkujouluja varten, ja moni pukee paidan päälle jo juhlaan. Pikkujoulujen nimetty kuski on kohtelias kiitos sille, joka ajaa muut kotiin. Pieneen lahjanvaihtoon sopii koriste omalla tekstillä.",
      `Pikkujouluja vietetään marras- ja joulukuussa, ja toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta, joten tilaa vähintään kolme viikkoa ennen juhlaa.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska pikkujoululahja?",
        a: "Lahja, joka naurattaa koko porukkaa avattaessa: toimistohuumorin paita, Pikkujoulut 2026: muistetaan 2036 -huppari tai oma vitsi koristeessa.",
      },
      {
        q: "Löytyykö edullinen pikkujoululahja?",
        a: "Koriste on t-paitaa edullisempi, ja siihen saa oman tekstin.",
      },
      {
        q: "Kuinka ajoissa pikkujoululahja pitää tilata?",
        a: `Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta, joten tilaa vähintään kolme viikkoa ennen pikkujouluja.`,
      },
      {
        q: "Mikä sopii lahjaksi tuntemattomalle työkaverille?",
        a: "Työtä koskeva teksti, kuten Tämäkin olisi voinut olla sähköposti. Lisää vinkkejä tuntemattomalle saajalle on sivulla Salaisen joulupukin lahja.",
      },
    ],
    related: ["/salainen-joulupukki-lahja", "/joululahja-tyokaverille", "/lahjat/alle-30-euroa", "/joululahja-kaverille"],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [
      { href: "/blogi/pikkujouluasu-2026", label: "Opas: pikkujouluasu 2026" },
      { href: "/blogi/pikkujoulu-teema-ideat", label: "Opas: pikkujoulu teema ideoita" },
      { href: "/blogi/pikkujouluohjelma-tyopaikalle", label: "Opas: pikkujouluohjelmaa työpaikalle" },
      { href: "/blogi/pikkujoululahja-miehelle", label: "Opas: pikkujoululahja miehelle" },
    ],
    opas: [
      {
        otsikko: "Paita juhla-asuksi vai lahjaksi",
        teksti: [
          "Pikkujoulupaidan voi antaa lahjana ennen juhlaa, jolloin saaja ehtii pukea sen illaksi. Silloin tilaus kannattaa tehdä vähintään kolme viikkoa ennen pikkujouluja. Jos porukka sopii yhteisestä teemasta, kaikki voivat tilata saman mallin samaan tilaukseen, ja kahdesta tuotteesta alkaen toimitus on ilmainen.",
          "Lahjanvaihtoon paita sopii, kun hintaraja on noin 30 euroa: t-paita maksaa 27,90 €. Huppari maksaa 52,90 €, joten se on lahja, jonka koko porukka antaa yhdelle, esimerkiksi illan järjestäjälle.",
        ],
      },
      {
        otsikko: "Mikä malli kenellekin",
        teksti: [
          "Tanssilattian kuningas ja Tänään tanssin, huomenna kadun sopivat sille, joka on ensimmäisenä tanssimassa. Karaokevuoro varattu jo syyskuussa on mikrofonin ystävälle. Pikkujoulut. Muistan osittain ja Pikkujouluissa kaikki on salaista ovat koko porukan yhteinen vitsi. Pikkujoulujen nimetty kuski on kiitos kuljettajalle.",
          "Jos saaja ei ole tuttu, valitse toimistoaiheinen lahja salaisen joulupukin sivulta. Pomolle annettavat lahjat ovat omalla sivullaan.",
        ],
      },
    ],
    filter: PIKKUJOULU,
  },
  {
    path: "/salainen-joulupukki-lahja",
    name: "Salaisen joulupukin lahja",
    group: "joulu",
    title: "Salaisen joulupukin lahja: hauskat ideat | Huumorikauppa",
    description:
      "Salaisen joulupukin lahja, kun et tunne saajaa: työelämähuumorin t-paidat ja koriste, kaikki alle 30 euroa.",
    h1: "Salaisen joulupukin lahja",
    intro: [
      "Salaisen joulupukin lahjaksi sopii tuote, joka toimii kenelle tahansa: työelämää koskeva huumoripaita tai koriste, jonka vitsi ei vaadi saajan tuntemista.",
      "Jos et tiedä saajan kokoa, valitse koriste, jossa kokoa ei tarvita.",
      `Tämän sivun t-paidoissa teksti koskee työtä tai arkea eikä saajaa itseään, esimerkiksi Tärkeintä työssä on lounastauko, ja kaikki tuotteet maksavat enintään 30 euroa. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hyvä salaisen joulupukin lahja?",
        a: "Tuote, jonka vitsi toimii saajasta riippumatta, kuten työelämähuumorin t-paita tai koriste.",
      },
      {
        q: "Mitä saa salaisen joulupukin pienellä budjetilla?",
        a: "Koristeen. Se on t-paitaa edullisempi.",
      },
      {
        q: "Entä jos en tiedä saajan kokoa?",
        a: "Valitse koriste. Siinä ei ole kokoa.",
      },
      {
        q: "Sopiiko lahja työpaikan arvontaan?",
        a: "Sopii. Tämän sivun tekstit eivät koske saajan ulkonäköä, ikää tai alkoholia, joten ne voi avata koko työporukan edessä.",
      },
    ],
    related: ["/lahjat/pikkujouluihin", "/joululahja-tyokaverille", "/lahjat/alle-30-euroa", "/joululahja-kaverille"],
    categories: ["t-paidat", "hupparit"],
    filter: SALAINEN_PUKKI,
    sort: "price-desc",
  },

  // ─── Tuotteet ───
  {
    // Black Friday (päivät api/_lib/vakiot.js TPAITAPARI_KAMPANJA). Kuluttajansuojalaki 2:6 a §: t-paidan
    // hinta ja 30 päivän alin hinta kerrotaan, ei ennen-hintoja. Kampanjan tila näytetään selaimessa (LandingPage).
    path: "/black-friday",
    name: "Black Friday",
    group: "tuotteet",
    title: `Black Friday 2026: kaksi t-paitaa ${BF_EUR(TPAITAPARI_KAMPANJA.parihinta)} | Huumorikauppa`,
    description:
      `Black Friday ${BF_ALKU.split(" ")[1]}-${BF_LOPPU.split(" ")[1]}: kaksi hauskaa t-paitaa ${BF_EUR(TPAITAPARI_KAMPANJA.parihinta)}. T-paidan hinta ja alin hinta 30 päivän aikana ${BF_EUR(TPAITAPARI_KAMPANJA.alinHinta30pv)}.`,
    h1: `Black Friday: kaksi t-paitaa ${BF_EUR(TPAITAPARI_KAMPANJA.parihinta)}`,
    intro: [
      `Black Friday -tarjous on voimassa ${BF_ALKU} klo 00.00 - ${BF_LOPPU} klo 23.59 Suomen aikaa: kaksi t-paitaa maksaa yhteensä ${BF_EUR(TPAITAPARI_KAMPANJA.parihinta)}, kun korissa on kaksi t-paitaa.`,
      `Tarjous koskee kaikkia ${BF_EUR(TPAITAPARI_KAMPANJA.kappalehinta)}:n t-paitoja, ja parin voi koota kahdesta eri paidasta. Kampanjan t-paitojen hinta on ${BF_EUR(TPAITAPARI_KAMPANJA.kappalehinta)}, ja alin hinta 30 päivän aikana ennen tarjousta on ${BF_EUR(TPAITAPARI_KAMPANJA.alinHinta30pv)}. Hinta lasketaan ostoskorissa ilman koodia.`,
      BF_JOULU_TPAIDAT === TPAITAPARI_KAMPANJA.loppu
        ? `T-paidat ehtivät jouluksi, kun tilaat viimeistään ${BF_JOULU_TEKSTI}, joten tarjouksen viimeinen päivä on myös t-paitojen joulun viimeinen tilauspäivä.`
        : `T-paidat ehtivät jouluksi, kun tilaat viimeistään ${BF_JOULU_TEKSTI}.`,
    ],
    faqs: [
      {
        q: "Miten Black Friday -tarjous toimii?",
        a: `Lisää ostoskoriin kaksi t-paitaa. Ostoskori laskee parin hinnaksi ${BF_EUR(TPAITAPARI_KAMPANJA.parihinta)} ilman alennuskoodia.`,
      },
      {
        q: "Paljonko maksavat kolme tai neljä t-paitaa?",
        a: "Jokainen pari maksaa 44,90 €. Kolme t-paitaa maksaa 69,78 € ja neljä t-paitaa 89,80 €. Neljän t-paidan tilauksessa toimitus on ilmainen.",
      },
      {
        q: "Koskeeko tarjous huppareita?",
        a: "Ei. Hupparin ja t-paidan yhdistelmään sekä muihin kahden tuotteen tilauksiin saat kahden tuotteen alennuksen -5 %.",
      },
      {
        q: "Voiko tarjouksen yhdistää alennuskoodiin?",
        a: "Ei. Kun kassalla käytetään alennuskoodia, tarjous ei ole voimassa samassa tilauksessa.",
      },
      {
        q: "Mikä on t-paidan alin hinta 30 päivän aikana?",
        a: `${BF_EUR(TPAITAPARI_KAMPANJA.alinHinta30pv)}. Kampanjan t-paitojen hinta on ollut ${BF_EUR(TPAITAPARI_KAMPANJA.kappalehinta)} koko tarjousta edeltäneet 30 päivää.`,
      },
      {
        q: "Ehtiikö tilaus jouluksi?",
        a: `Ehtii, kun tilaat t-paidat viimeistään ${BF_JOULU_TEKSTI}. Toimitus kestää ${TOIMITUSAIKA_TEKSTI} arkipäivää ja maksaa ${TOIMITUSMAKSU_TEKSTI} €, ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
    ],
    related: ["/joululahjat", "/meemipaidat", "/suomalainen-huumori-paidat", TONNIN_SETELI_PATH],
    categories: ["t-paidat"],
    // Meemit ensin, jotta ruudukko eroaa t-paitakategoriasta.
    featured: MEEMI,
    filter: (p) => p.category === "t-paidat" && Math.abs(p.price - 24.9) < 0.005 && !looksLikeMug(p),
  },
  {
    path: "/meemipaidat",
    name: "Meemipaidat",
    group: "tuotteet",
    title: "Meemipaidat: hauskat meemi t-paidat | Huumorikauppa",
    description:
      `Meemipaidat ja -hupparit suomalaisista meemeistä: se oli tonnin seteli, oispa kaljaa, Saatanan Tunarit, ICE AATANA ja Kalju. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Meemipaidat",
    intro: [
      "Meemipaita on t-paita tai huppari, johon on painettu tunnettu meemi tai lausahdus, kuten se oli tonnin seteli, oispa kaljaa tai ois viisaampi häipyy täält.",
      "Suomalainen meemi toimii paidassa, koska sen tunnistaa ilman selityksiä. Valikoimassa ovat myös ICE AATANA, Maailman Mestarit 2026, Saatanan Tunarit, Kalju ja Amatimies, ja useimmista on sekä t-paita että huppari.",
      "Meemipaita on helppo lahja kaverille, jonka huumorin tunnet. Teinille sopivat meemit ilman alkoholia ja kirosanoja on koottu sivulle Hauska joululahja teinille.",
    ],
    faqs: [
      {
        q: "Mikä on meemipaita?",
        a: "Paita, johon on painettu tunnettu meemi tai lausahdus. Meemipaidan vitsin tunnistaa ilman selitystä.",
      },
      {
        q: "Mitä meemejä paidoissa on?",
        a: "Esimerkiksi se oli tonnin seteli, Tonnin Seteli, oispa kaljaa, Saatanan Tunarit, ICE AATANA, Kalju ja Amatimies.",
      },
      {
        q: "Onko meemipaitoja hupparina?",
        a: "On. Useimmista meemiteksteistä on sekä t-paita että huppari.",
      },
      {
        q: "Voiko oman meemin painaa paitaan?",
        a: "Voi. Oma teksti/kuva -paidassa kirjoitat tekstin tai kuvatoiveen tuotesivulla.",
      },
    ],
    related: ["/suomalainen-huumori-paidat", "/setamiespaidat", "/joululahja-kaverille", TONNIN_SETELI_PATH],
    categories: ["t-paidat", "hupparit"],
    filter: MEEMI,
  },
  {
    // Suosituimmat (1.11.2026, /linkit-sivun bio-linkki): tuotesyötteen top50 (api/_lib/top50.generated.js),
    // joka on koottu myydyimmistä tuotteista ja Search Consolen haetuimmista ikävuosipaidoista.
    path: "/suosituimmat",
    name: "Suosituimmat paidat",
    group: "tuotteet",
    title: "Suosituimmat hauskat paidat ja hupparit | Huumorikauppa",
    description:
      "Suosituimmat paidat: myydyimmät meemipaidat, kuten se oli tonnin seteli ja Saatanan Tunarit, sekä haetuimmat synttäripaidat.",
    h1: "Suosituimmat paidat",
    intro: [
      "Tälle sivulle on koottu Huumorikaupan suosituimmat tuotteet: myydyimmät meemipaidat ja -hupparit sekä haetuimmat syntymäpäiväpaidat.",
      "Mukana ovat esimerkiksi se oli tonnin seteli, Tonnin Seteli ja Saatanan Tunarit. Useimmista on sekä t-paita että huppari, ja paidan voi valita usealla värillä ja koolla.",
      "Jos etsit lahjaa tietylle ihmiselle, katso myös joululahjat, synttärilahjat ja harrastajan paidat.",
    ],
    faqs: [
      {
        q: "Miten suosituimmat tuotteet valitaan?",
        a: "Listalla ovat myydyimmät tuotteet ja ne syntymäpäiväpaidat, joita haetaan eniten.",
      },
      {
        q: "Onko suosituimmista paidoista huppareita?",
        a: "On. Useimmista suosituista teksteistä on sekä t-paita että huppari.",
      },
      {
        q: "Mikä suosituista paidoista sopii lahjaksi?",
        a: "Meemipaita sopii kaverille, jonka huumorin tunnet. Synttäripaita sopii, kun päivänsankari täyttää tasavuosia.",
      },
      {
        q: "Missä paidat painetaan?",
        a: "Paidat painetaan tilauksesta painotaloissa, joiden toimitusaika näkyy tuotesivulla ja kassalla.",
      },
    ],
    related: ["/meemipaidat", "/joululahjat", "/syntymapaivalahjat", "/lahjat/harrastajalle"],
    categories: ["t-paidat", "hupparit"],
    filter: (p) => TOP50.has(p.slug),
  },
  {
    path: "/suomalainen-huumori-paidat",
    name: "Suomalainen huumori",
    group: "tuotteet",
    title: "Suomalainen huumori t-paidat ja hupparit | Huumorikauppa",
    description:
      `T-paidat ja hupparit suomalaisella huumorilla: Saatanan Tunarit, Suomi Finland, Isäntä, avantouinti ja pilkkiminen. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Suomalainen huumori paidoissa",
    intro: [
      "Suomalainen huumori t-paidassa tarkoittaa tekstiä, joka nojaa suomalaiseen arkeen: kirosanat, talon isäntä, avantouinti, pilkkiminen ja oispa kaljaa.",
      "Kirosanahuumoria edustavat Saatanan Tunarit ja ICE AATANA, kotimaista ylpeyttä Suomi Finland. Talven lajeille on omat paitansa: avantouijan -20°C sopiva uimakeli ja pilkkijän Jää kantaa, pilkki tulee.",
      "Sisua kotiseudulta tarjoavat kaupunkihupparit, joissa paikkakuntalainen selviää mistä vain. Ne löytyvät kaupunkisivuilta, esimerkiksi Tampere ja Oulu.",
    ],
    faqs: [
      {
        q: "Mitä on suomalainen huumori paidassa?",
        a: "Tekstejä, jotka nojaavat suomalaiseen arkeen: kirosanoja, talon isäntä, avantouinti, pilkkiminen ja oispa kaljaa.",
      },
      {
        q: "Onko perkele-paitoja?",
        a: "Perkele-tekstiä valikoimassa ei ole. Kirosanahuumoria ovat Saatanan Tunarit ja ICE AATANA, ja Oma teksti/kuva -paitaan voit kirjoittaa oman tekstin.",
      },
      {
        q: "Onko saunapaitoja?",
        a: "Valikoimassa ei ole saunapaitoja. Saunojalle sopivat talven lajien paidat, kuten avantouijan ja pilkkijän paidat.",
      },
      {
        q: "Onko sisu-paitoja?",
        a: "Sisu näkyy kaupunkihuppareissa, joissa paikkakuntalainen selviää mistä vain. Ne löytyvät kaupunkisivuilta.",
      },
    ],
    related: ["/meemipaidat", "/setamiespaidat", TONNIN_SETELI_PATH, "/lahjat/harrastajalle"],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [
      { href: "/kaupunki/tampere", label: "Tampere-paidat" },
      { href: "/kaupunki/oulu", label: "Oulu-paidat" },
    ],
    filter: SUOMI,
  },
  {
    path: TONNIN_SETELI_PATH,
    name: "Tonnin seteli -paidat",
    group: "tuotteet",
    title: "Se oli tonnin seteli -paita ja huppari | Huumorikauppa",
    description:
      `Se oli tonnin seteli -paita ja -huppari sekä Tonnin Seteli -paidat meemin tunteville. Koot S-5XL, toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Se oli tonnin seteli -paidat ja hupparit",
    intro: [
      "Se oli tonnin seteli on suomalainen meemilausahdus, jolla surraan liioitellen rahaa, joka vain katosi: tonnin seteliä harva on koskaan nähnyt, ja juuri liioittelu tekee vitsistä hauskan.",
      "Tekstistä on kaksi versiota. Se oli tonnin seteli. on koko lausahdus pisteen kanssa, ja Tonnin Seteli on lyhyempi teksti. Kummastakin on t-paita ja huppari kooissa S-5XL, ja ne näkyvät listassa ensimmäisinä.",
      `Samaan sarjaan sopivat muut suomalaiset meemit, kuten oispa kaljaa, Saatanan Tunarit, ICE AATANA ja ois viisaampi häipyy täält. Toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
    ],
    faqs: [
      {
        q: "Mitä se oli tonnin seteli tarkoittaa?",
        a: "Se on suomalainen meemilausahdus, jolla muistellaan suureellisesti kadonnutta rahaa. Vitsi on liioittelussa: menetys kuulostaa lopulliselta ja dramaattiselta, vaikka tarina paisuu joka kerta kerrottaessa.",
      },
      {
        q: "Mitä eroa on se oli tonnin seteli- ja Tonnin Seteli -paidoilla?",
        a: "Teksti. Se oli tonnin seteli. -tuotteissa on koko lausahdus pisteen kanssa, Tonnin Seteli -tuotteissa lyhyempi teksti. Kummastakin on t-paita ja huppari.",
      },
      {
        q: "Kenelle tonnin seteli -paita sopii lahjaksi?",
        a: "Kaverille, veljelle tai työkaverille, joka tuntee meemin tai muistelee menetettyjä rahojaan joka illanvietossa. Se sopii synttäreille, pikkujouluihin ja joululahjaksi.",
      },
      {
        q: "Mitä kokoja tonnin seteli -paidoissa on?",
        a: "T-paidat ja hupparit ovat kooissa S-5XL. Tuotesivun kokoapu näyttää valitulle värille saatavilla olevat koot.",
      },
      {
        q: "Ehtiikö tonnin seteli -paita jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/meemipaidat", "/suomalainen-huumori-paidat", "/joululahja-kaverille", "/lahjat/veljelle", "/joululahjat"],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [
      { href: TONNIN_SETELI_TPAITA, label: "Tonnin Seteli -t-paita" },
      { href: SE_OLI_TPAITA, label: "Se oli tonnin seteli -t-paita" },
    ],
    filter: any(TONNIN_SETELI, SUOMI_MEEMIT),
    featured: TONNIN_SETELI,
  },
  {
    path: "/setamiespaidat",
    name: "Setämiespaidat",
    group: "tuotteet",
    title: "Setämiespaidat ja äijäpaidat | Huumorikauppa",
    description:
      `Setämiespaidat ja äijäpaidat: Kalju, Isäntä, Amatimies, Museokamaa ja Jos iskä ei osaa korjata sitä. T-paidat ja hupparit, toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Setämiespaidat",
    intro: [
      "Setämiespaita on t-paita tai huppari, jonka teksti nauraa keski-ikäisen miehen omille jutuille: kalju, talon isäntä, kaiken itse korjaaminen ja grillin vartiointi.",
      "Äijäpaitoja ovat esimerkiksi Isäntä, Amatimies ja Kalju. Isille sopii Jos iskä ei osaa korjata sitä ja vanhemmalle setämiehelle Museokamaa. Tekstit ovat lyhyitä, ja ne erottuvat kauas.",
      `Setähuumori toimii lahjana, kun saaja vitsailee itsekin samoista asioista. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on setämiespaita?",
        a: "Huumoripaita, jonka teksti liittyy keski-ikäisen miehen omiin juttuihin, kuten kaljuun, isännän rooliin tai kaiken itse korjaamiseen.",
      },
      {
        q: "Mitä eroa on setämiespaidalla ja äijäpaidalla?",
        a: "Molemmat ovat miehen omille piirteille nauravia tekstipaitoja. Äijämäisiä ovat Isäntä ja Amatimies, setämäisiä Museokamaa ja Jos iskä ei osaa korjata sitä.",
      },
      {
        q: "Sopiiko setämiespaita lahjaksi isälle?",
        a: "Sopii, kun isä nauraa itselleen. Isälle rajatut tuotteet ovat sivulla Hauska joululahja isälle.",
      },
      {
        q: "Onko setämiespaitoja hupparina?",
        a: "On. Kalju, Isäntä, Amatimies ja Museokamaa ovat saatavilla myös hupparina.",
      },
    ],
    related: ["/joululahja-isalle", "/hauska-isanpaivalahja", "/hauskat-lahjat-miehelle", "/meemipaidat", "/lahjat/50-vuotiaalle-miehelle"],
    categories: ["t-paidat", "hupparit"],
    filter: SETA,
  },

  // ─── Lahjat ───
  {
    path: "/lahjat/30-vuotiaalle-miehelle",
    name: "Lahja 30-vuotiaalle miehelle",
    group: "lahjat",
    // 2026-12-22: SC 28 pv (vienti 2026-11-23) 381 näyttöä, CTR 2,6 %, sijoitus 9. Mukana myös "lahja 30-vuotiaalle miehelle".
    title: "30v lahja miehelle: hauskat 30-vuotislahjat | Huumorikauppa",
    description:
      `Lahja 30-vuotiaalle miehelle: 30v-paidat ja -hupparit kuten 30 nuori, villi ja jo väsynyt. Ilmainen toimitus kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
    h1: "Hauska 30v lahja miehelle",
    intro: [
      "Hauska lahja 30-vuotiaalle miehelle on 30v-paita tai -huppari, jonka teksti nauraa kolmenkympin rajapyykille: 30 nuori, villi ja jo väsynyt, 30v selkä alkaa jo rusahdella tai 30 ja liian vanha tyhmyyksiin, teen ne silti.",
      "Kolmekymppisen vitsi toimii, koska se on puoliksi totta. Juhlat venyvät yhä, mutta palautuminen kestää pidempään, ja kaveriporukka tunnistaa tilanteen heti. Jos sankari ottaa iän kevyesti, valitse rusahteleva selkä tai väsynyt villimies. Jos hän pitää enemmän kehuista, 30v paranen iän myötä kuin viini on varma valinta.",
      `Kaikki tämän sivun tuotteet ovat 30-vuotistekstejä t-paitoina ja huppareina. Paidat painetaan tilauksesta, ja toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, joten tilaa vähintään kolme viikkoa ennen juhlia.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja 30-vuotiaalle miehelle?",
        a: "30v-paita tai -huppari, esimerkiksi 30 nuori, villi ja jo väsynyt tai 30v selkä alkaa jo rusahdella.",
      },
      {
        q: "Mitä lahjaksi 30-vuotiaalle miehelle?",
        a: "Paita tai huppari, joka nauraa kolmenkympin rajapyykille, kuten 30 ja liian vanha tyhmyyksiin, teen ne silti. Jos haluat saajan nimen paitaan, valitse personoitu paita.",
      },
      {
        q: "Sopiiko 30v-paita lahjaksi veljelle tai kaverille?",
        a: "Sopii. 30 nuori, villi ja jo väsynyt on veljien ja kaveriporukan suosikki, koska vitsi on puoliksi totta.",
      },
      {
        q: "Paljonko 30v lahja maksaa?",
        a: `T-paidat maksavat ${HINTA.tpaitaHaarukka}, hupparit alkaen ${HINTA.huppariAlkaen} ja personoitu paita nimellä ja iällä ${HINTA.personoitu}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Paita vai huppari 30-vuotislahjaksi?",
        a: "Sama teksti on useimmiten saatavilla molempina. Huppari on talvijuhliin käytännöllisempi, t-paita edullisempi.",
      },
      {
        q: "Sopivatko 30v-paidat myös naiselle?",
        a: "30v paranen iän myötä kuin viini sopii kenelle tahansa. Naisille suunnatut ikävuosipaidat ovat sivulla Hauskat lahjat naiselle.",
      },
    ],
    extraLinks: [{ href: "/personoitu-paita", label: "Personoitu paita nimellä ja iällä" }, { href: "/blogi/lahja-miehelle-30v-40v-50v-60v", label: "Opas: lahja miehelle 30v, 40v, 50v ja 60v" }],
    related: ["/lahjat/40-vuotiaalle-miehelle", "/syntymapaivalahjat", "/lahja-kaverille", "/meemipaidat"],
    categories: ["t-paidat", "hupparit"],
    filter: all(age(30), not(workYears)),
  },
  {
    path: "/lahjat/40-vuotiaalle-miehelle",
    name: "Lahja 40-vuotiaalle miehelle",
    group: "lahjat",
    title: "Hauska lahja 40-vuotiaalle miehelle | Huumorikauppa",
    description:
      `40v-paidat ja -hupparit: 40v ei vanha, vintage ja 40 vuotta, henkisesti 18. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä, ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
    h1: "Hauskat lahjat 40-vuotiaalle miehelle",
    intro: [
      "Hauska lahja 40-vuotiaalle miehelle on 40v-paita tai -huppari, jonka teksti kääntää ikävuodet vitsiksi, kuten 40v ei vanha, vintage tai 40v kunnossa niinku 20v.",
      "40-vuotistekstit tekevät iästä vitsin aiheen ilman loukkausta: ne kehuvat tai liioittelevat. Jos syntymäpäiväsankari on isä, sopivat myös isä-aiheiset paidat, ja harrastajalle harrastuspaidat.",
      `Juhliin tilaa ajoissa, sillä toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja 40-vuotiaalle miehelle?",
        a: "40v-paita tai -huppari, esimerkiksi 40v ei vanha, vintage tai 40 vuotta, henkisesti 18.",
      },
      {
        q: "Millainen ikävitsi ei loukkaa 40-vuotiasta?",
        a: "Teksti, joka kehuu tai liioittelee hyvään suuntaan, kuten 40v ei keski-ikä, klassikko. Se nauraa iälle eikä saajalle.",
      },
      {
        q: "Kuinka ajoissa lahja pitää tilata?",
        a: `Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta, joten tilaa vähintään kolme viikkoa ennen juhlia.`,
      },
      {
        q: "Paljonko 40v-paita maksaa?",
        a: `T-paita maksaa alkaen ${HINTA.tpaitaUniikki} ja huppari alkaen ${HINTA.huppariAlkaen}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Miten valitsen koon 40-vuotiaalle?",
        a: "Tuotesivulla on kokotaulukko senttimetreinä. Vertaa leveyttä ja pituutta saajan omaan hyvin istuvaan paitaan. Jos koko ei sovi, tuotteella on 14 päivän palautusoikeus.",
      },
      {
        q: "Onko 40-vuotiaalle naiselle omia paitoja?",
        a: "40 ja fabulous on tehty juhlijalle, joka juhlii tyylillä. Naisten lahjaideat ovat sivulla Hauskat lahjat naiselle.",
      },
    ],
    extraLinks: [{ href: "/personoitu-paita", label: "Personoitu paita nimellä ja iällä" }, { href: "/blogi/lahja-miehelle-30v-40v-50v-60v", label: "Opas: lahja miehelle 30v, 40v, 50v ja 60v" }],
    related: ["/lahjat/50-vuotiaalle-miehelle", "/syntymapaivalahjat", "/hauskat-lahjat-miehelle", "/lahjat/harrastajalle"],
    categories: ["t-paidat", "hupparit"],
    filter: all(age(40), not(workYears), not(theme(/fabulous/))),
  },
  {
    path: "/lahjat/50-vuotiaalle-miehelle",
    name: "Lahja 50-vuotiaalle miehelle",
    group: "lahjat",
    title: "Mitä lahjaksi 50-vuotiaalle miehelle? | Huumorikauppa",
    description:
      `50 v lahja miehelle: 50v-paidat ja -hupparit kuten 50v puoli vuosisataa, ei naarmuakaan ja Museokamaa. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauska lahja 50-vuotiaalle miehelle",
    intro: [
      "Hauska lahja 50-vuotiaalle miehelle on 50v-paita tai -huppari, jossa puoli vuosisataa on vitsin aihe, kuten 50v puoli vuosisataa, ei naarmuakaan tai 50 ja hopeanhohtoinen (vain hiukset).",
      "Museokamaa sopii 50-vuotiaalle, joka nauraa jo itselleen vanhana mallina, ja 50 vuotta nuori juhlijalle, joka ei koe ikäänsä.",
      `50-vuotislahjaksi huppari on t-paitaa näyttävämpi, ja toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja 50-vuotiaalle miehelle?",
        a: "50v-paita tai -huppari, esimerkiksi 50v puoli vuosisataa, ei naarmuakaan, tai Museokamaa.",
      },
      {
        q: "Mitä antaa 50-vuotiaalle, jolla on jo kaikkea?",
        a: "Personoidun paidan, johon tulee hänen nimensä ja ikänsä, esimerkiksi Pekka 50v: kokenut, ei vanha. Esikatselu näyttää tekstin ennen tilausta.",
      },
      {
        q: "Mitä lahjaksi 50-vuotiaalle isälle?",
        a: "Museokamaa tai 50v puoli vuosisataa, ei naarmuakaan. Isävitseistä pitävälle sopivat myös Kalju, Isäntä ja Amatimies.",
      },
      {
        q: "Paljonko 50v lahja miehelle maksaa?",
        a: `T-paidat maksavat ${HINTA.tpaitaHaarukka}, hupparit alkaen ${HINTA.huppariAlkaen} ja personoitu paita nimellä ja iällä ${HINTA.personoitu}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Sopiiko ikävitsi lahjaksi 50-vuotiaalle?",
        a: "Sopii, kun teksti on myönteinen. 50 vuotta nuori ja 50v puoli vuosisataa, ei naarmuakaan kehuvat eivätkä moiti.",
      },
      {
        q: "Kuinka ajoissa tilaus pitää tehdä?",
        a: `Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, joten tilaa vähintään kolme viikkoa ennen juhlia.`,
      },
    ],
    extraLinks: [{ href: "/personoitu-paita", label: "Personoitu paita nimellä ja iällä" }, { href: "/blogi/lahja-miehelle-30v-40v-50v-60v", label: "Opas: 50v lahja miehelle" }, { href: "/blogi/mita-antaa-50-vuotiaalle-jolla-on-jo-kaikkea", label: "Mitä antaa 50-vuotiaalle, jolla on jo kaikkea" }],
    related: ["/lahjat/40-vuotiaalle-miehelle", "/lahjat/60-vuotiaalle-miehelle", "/syntymapaivalahjat", "/setamiespaidat"],
    categories: ["t-paidat", "hupparit"],
    filter: any(age(50), theme(/museokamaa/)),
  },
  {
    path: "/lahjat/60-vuotiaalle-miehelle",
    name: "Lahja 60-vuotiaalle miehelle",
    group: "lahjat",
    title: "Mitä lahjaksi 60-vuotiaalle miehelle? | Huumorikauppa",
    description:
      `Mitä lahjaksi 60-vuotiaalle miehelle? 60v takuu mennyt, toimii silti, 60v kokenut, ei vanha ja personoitu paita nimellä. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauska 60v lahja miehelle",
    intro: [
      "Hauska lahja 60-vuotiaalle miehelle on 60v-paita tai -huppari, jonka teksti kehuu kokemusta tai liioittelee kuntoa, kuten 60v takuu mennyt, toimii silti.",
      "Valikoimassa on useita 60-vuotisaiheita, ja useimmista on sekä t-paita että huppari. Jos 60-vuotias on jäämässä eläkkeelle, eläkelahjoissa ovat Olen eläkkeellä ja muut eläketekstit.",
      `60-vuotislahja kannattaa tilata vähintään kolme viikkoa ennen juhlia, sillä toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja 60-vuotiaalle miehelle?",
        a: "60v-paita tai -huppari, esimerkiksi 60v kokenut, ei vanha tai 60v takuu mennyt, toimii silti.",
      },
      {
        q: "Mitä lahjaksi 60-vuotiaalle miehelle, jolla on jo kaikkea?",
        a: "Personoidun paidan, johon tulee hänen nimensä ja ikänsä, esimerkiksi Pekka 60v: takuu mennyt, toimii silti. Sellaista hänellä ei vielä ole.",
      },
      {
        q: "Mikä on hauska 60v lahja isälle?",
        a: "60v takuu mennyt, toimii silti tai 60v mutta fyysinen kunto kuin 20v. Isoisälle sopivat myös pappa- ja ukki-paidat sivulla Lahja isoisälle.",
      },
      {
        q: "Paljonko 60v lahja miehelle maksaa?",
        a: `T-paidat maksavat ${HINTA.tpaitaHaarukka}, hupparit alkaen ${HINTA.huppariAlkaen} ja personoitu paita nimellä ja iällä ${HINTA.personoitu}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Sopiiko lahja myös naiselle?",
        a: "60-vuotistekstit eivät ole sukupuolisidonnaisia. Naisille rajattu valikoima on sivulla Hauskat lahjat 60-vuotiaalle naiselle.",
      },
      {
        q: "Mikä sopii 60-vuotiaalle, joka jää eläkkeelle?",
        a: "Eläkeläishuumori, kuten Olen eläkkeellä tai Eläkeläinen, aamuherätys vapaaehtoinen. Ne ovat sivulla Hauskat eläkelahjat.",
      },
    ],
    extraLinks: [{ href: "/personoitu-paita", label: "Personoitu paita nimellä ja iällä" }, { href: "/blogi/lahja-miehelle-30v-40v-50v-60v", label: "Opas: 60v lahja miehelle" }],
    related: ["/lahjat/60-vuotiaalle-naiselle", "/lahjat/50-vuotiaalle-miehelle", "/lahjat/70-vuotiaalle", "/elakelahjat"],
    categories: ["t-paidat", "hupparit"],
    filter: age(60),
    featured: theme(/kokenut/, /kokemusta/, /takuu/, /kunto/),
  },
  {
    path: "/lahjat/70-vuotiaalle",
    name: "Lahja 70-vuotiaalle",
    group: "lahjat",
    title: "Hauska lahja 70-vuotiaalle | Huumorikauppa",
    description:
      `70 v lahja miehelle tai naiselle: 70 vuotta, mitä siitä -paita, ukki- ja pappa-paidat sekä eläkeläisen hupparit. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauskat lahjat 70-vuotiaalle",
    intro: [
      "Hauska lahja 70-vuotiaalle on paita, jossa ikä on sivuseikka, kuten 70 vuotta, mitä siitä, tai eläkepäivistä nauttiva teksti, kuten Eläkkeellä, kiireinen tekemään ei mitään.",
      "70-vuotiaalle isälle tai isoisälle sopivat ukki- ja pappa-paidat sekä Museokamaa. Eläkeläistekstit eivät ole sukupuolisidonnaisia, joten ne käyvät myös 70-vuotiaalle naiselle.",
      `Jos juhlija kalastaa tai mökkeilee, harrastuspaidat ovat sivulla Hauskat lahjat harrastajalle. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, joten tilaa vähintään kolme viikkoa ennen juhlia.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja 70-vuotiaalle?",
        a: "Paita, jonka teksti tekee iästä sivuseikan, kuten 70 vuotta, mitä siitä, tai eläkeläishuumori.",
      },
      {
        q: "Mikä on 70 v lahja isälle?",
        a: "Ukki- tai pappa-paita, jos hänellä on lapsenlapsia, tai Museokamaa. Isälle rajattu valikoima on sivulla Hauska joululahja isälle.",
      },
      {
        q: "Sopivatko tuotteet 70-vuotiaalle naiselle?",
        a: "Eläkeläistekstit sopivat, koska ne eivät ole sukupuolisidonnaisia. Ukki- ja pappa-paidat on tehty miehelle.",
      },
      {
        q: "Voiko lahjaan lisätä onnittelutekstin?",
        a: "Voi. Oma teksti/kuva -tuotteissa kirjoitat oman tekstin tuotesivulla, enintään 200 merkkiä.",
      },
    ],
    related: ["/lahjat/60-vuotiaalle-miehelle", "/elakelahjat", "/lahjat/isoisalle", "/joululahja-papalle"],
    categories: ["t-paidat", "hupparit"],
    filter: any(age(70), ELAKE, PAPPA, theme(/museokamaa/)),
    featured: any(age(70), PAPPA, theme(/museokamaa/)),
  },
  {
    path: "/lahjat/50-vuotiaalle-naiselle",
    name: "Lahja 50-vuotiaalle naiselle",
    group: "lahjat",
    title: "50v lahja naiselle: hauska 50-vuotislahja | Huumorikauppa",
    description:
      `50 v lahja naiselle: 50 ja hopeanhohtoinen (vain hiukset), 50 vuotta nuori ja muut 50v-paidat ja -hupparit sekä Super äiskä. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauska 50v lahja naiselle",
    intro: [
      "Hauska lahja 50-vuotiaalle naiselle on 50v-paita tai -huppari, jonka teksti kehuu, kuten 50 vuotta nuori tai 50 ja hopeanhohtoinen (vain hiukset).",
      "Naiselle valittu ikävitsi toimii, kun se on hänen puolellaan: tekstit kuten 50v puoli vuosisataa, ei naarmuakaan nauravat iälle eivätkä ulkonäölle. Äidille 50-vuotislahjaksi sopii myös Super äiskä -huppari.",
      `Huppari on t-paitaa näyttävämpi juhlalahja. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, joten tilaa vähintään kolme viikkoa ennen juhlia.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja 50-vuotiaalle naiselle?",
        a: "50v-paita tai -huppari, jonka teksti kehuu, kuten 50 vuotta nuori tai 50 ja hopeanhohtoinen (vain hiukset).",
      },
      {
        q: "Mikä on 50 v lahja äidille?",
        a: "50-vuotishuppari tai Super äiskä -huppari. Äidille rajatut tuotteet ovat sivulla Hauska joululahja äidille.",
      },
      {
        q: "Mikä on persoonallinen lahja 50-vuotiaalle naiselle?",
        a: "Personoitu paita, johon tulee hänen nimensä ja ikänsä, esimerkiksi Marja, 50 vuotta nuori. Esikatselu näyttää tekstin ennen tilausta.",
      },
      {
        q: "Mitä lahjaksi 50-vuotiaalle naiselle, jolla on jo kaikkea?",
        a: "Vitsin, jota hänellä ei vielä ole: 50 vuotta nuori -huppari tai personoitu paita. Lisää ideoita on oppaassa Mitä antaa 50-vuotiaalle, jolla on jo kaikkea.",
      },
      {
        q: "Paljonko 50v lahja naiselle maksaa?",
        a: `T-paidat maksavat ${HINTA.tpaitaHaarukka}, hupparit alkaen ${HINTA.huppariAlkaen} ja personoitu paita nimellä ja iällä ${HINTA.personoitu}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Millainen ikävitsi sopii naiselle?",
        a: "Myönteinen teksti, joka koskee ikää eikä ulkonäköä, kuten 50 vuotta nuori.",
      },
    ],
    extraLinks: [{ href: "/personoitu-paita", label: "Personoitu paita nimellä ja iällä" }, { href: "/blogi/lahja-naiselle-30v-40v-50v-60v", label: "Opas: 50v lahja naiselle" }, { href: "/blogi/mita-antaa-50-vuotiaalle-jolla-on-jo-kaikkea", label: "Mitä antaa 50-vuotiaalle, jolla on jo kaikkea" }],
    related: ["/lahjat/60-vuotiaalle-naiselle", "/hauskat-lahjat-naiselle", "/syntymapaivalahjat", "/lahjat/50-vuotiaalle-miehelle"],
    categories: ["hupparit", "t-paidat"],
    filter: any(age(50), theme(/äiskä/, /slay queen/)),
  },
  {
    path: "/lahjat/60-vuotiaalle-naiselle",
    name: "Lahja 60-vuotiaalle naiselle",
    group: "lahjat",
    title: "Mitä lahjaksi 60-vuotiaalle naiselle? | Huumorikauppa",
    description:
      "Mitä lahjaksi 60-vuotiaalle naiselle tai äidille? 60v mutta sydän kuin 20v, 60 vuotta nuori ja nokkela sekä personoitu paita nimellä ja iällä.",
    h1: "Hauska 60v lahja naiselle",
    intro: [
      "Hauska lahja 60-vuotiaalle naiselle on 60v-paita tai -huppari, jonka teksti korostaa mieltä eikä vuosia, kuten 60v mutta sydän kuin 20v tai 60 vuotta nuori ja nokkela.",
      "Jos 60-vuotias on äiti tai isoäiti, lahjaksi sopii myös omalla tekstillä painettu huppari, paita tai koriste, johon kirjoitetaan lasten tai lastenlasten tervehdys.",
      `Eläkkeelle jäävälle 60-vuotiaalle sopivat myös eläkelahjat. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja 60-vuotiaalle naiselle?",
        a: "60v-paita tai -huppari, esimerkiksi 60v mutta sydän kuin 20v tai 60 vuotta nuori ja nokkela.",
      },
      {
        q: "Mikä on 60 v lahja äidille?",
        a: "60-vuotishuppari tai omalla tekstillä painettu paita, jossa on lasten tervehdys.",
      },
      {
        q: "Mitä lahjaksi 60-vuotiaalle naiselle, jolla on jo kaikkea?",
        a: "Personoidun paidan, johon tulee hänen nimensä ja ikänsä, esimerkiksi Marja 60v: kokenut, ei vanha. Esikatselu näyttää tekstin ennen tilausta.",
      },
      {
        q: "Paljonko 60v lahja naiselle maksaa?",
        a: `T-paidat maksavat ${HINTA.tpaitaHaarukka}, hupparit alkaen ${HINTA.huppariAlkaen} ja personoitu paita nimellä ja iällä ${HINTA.personoitu}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Sopivatko 60v-paidat myös miehelle?",
        a: "Sopivat, tekstit eivät ole sukupuolisidonnaisia. Miehille rajattu valikoima on sivulla Hauskat lahjat 60-vuotiaalle miehelle.",
      },
      {
        q: "Kuinka ajoissa lahja pitää tilata?",
        a: `Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, joten tilaa vähintään kolme viikkoa ennen juhlia.`,
      },
    ],
    extraLinks: [{ href: "/personoitu-paita", label: "Personoitu paita nimellä ja iällä" }, { href: "/blogi/lahja-naiselle-30v-40v-50v-60v", label: "Opas: hauska lahja 60-vuotiaalle naiselle" }],
    related: ["/lahjat/60-vuotiaalle-miehelle", "/lahjat/50-vuotiaalle-naiselle", "/elakelahjat", "/lahjat/isoaidille"],
    categories: ["hupparit", "t-paidat"],
    filter: any(age(60), OMA_KOTIIN),
    featured: theme(/nuori/, /sydän/, /sydan/, /nokkela/),
    sort: "hupparit-first",
  },
  {
    path: "/elakelahjat",
    name: "Eläkelahjat",
    group: "lahjat",
    title: "Eläkelahja eläkkeelle jäävälle | Huumorikauppa",
    description:
      `Eläkelahja huumorilla: Olen eläkkeellä, 100% Eläkeläinen ja Eläkeläinen, aamuherätys vapaaehtoinen -paidat ja hupparit. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauska eläkelahja eläkkeelle jäävälle",
    intro: [
      "Hauska eläkelahja on paita tai huppari, joka juhlii vapautta työstä, kuten Olen eläkkeellä, Eläkkeellä, kiireinen tekemään ei mitään tai 40 vuotta töitä, nyt ikuinen viikonloppu.",
      `Eläketekstit eivät ole sukupuolisidonnaisia, joten sama lahja käy eläkkeelle jäävälle miehelle ja naiselle. Työkavereiden yhteislahjaksi sopii huppari, ja toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      `Eläkejuhliin tilaa vähintään kolme viikkoa etukäteen, sillä toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska eläkelahja?",
        a: "Paita tai huppari, joka juhlii vapaata, esimerkiksi Olen eläkkeellä tai Eläkeläinen, aamuherätys vapaaehtoinen.",
      },
      {
        q: "Mitä lahjaksi eläkkeelle jäävälle?",
        a: "Paidan tai hupparin, joka juhlii vapautta, kuten Virallisesti työtön, epävirallisesti vapaa tai Eläkkeellä, kiireinen tekemään ei mitään. Pitkän uran tehneelle sopii personoitava Alalla X vuotta.",
      },
      {
        q: "Mitä eläkeläiselle lahjaksi?",
        a: "Eläkeläishuumoria arkeen, kuten 100% Eläkeläinen tai Eläkeläinen, aamuherätys vapaaehtoinen. Isovanhemmalle sopivat myös pappa- ja ukki-paidat.",
      },
      {
        q: "Paljonko eläkelahja maksaa?",
        a: `T-paidat maksavat ${HINTA.tpaitaHaarukka}, hupparit alkaen ${HINTA.huppariAlkaen} ja personoitu paita nimellä ja iällä ${HINTA.personoitu}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
      {
        q: "Mikä on eläkelahja miehelle?",
        a: "Eläkeläishuppari, kuten 100% Eläkeläinen tai Olen eläkkeellä. Isoisälle sopivat myös ukki- ja pappa-paidat.",
      },
      {
        q: "Mikä on eläkelahja naiselle?",
        a: "Samat eläketekstit, koska ne eivät ole sukupuolisidonnaisia. Esimerkiksi Eläkkeellä, kiireinen tekemään ei mitään sopii kenelle tahansa.",
      },
    ],
    related: ["/joululahja-elakelaiselle", "/lahjat/70-vuotiaalle", "/lahjat/60-vuotiaalle-miehelle", "/lahjat/tyokaverille", "/joululahja-papalle"],
    categories: ["hupparit", "t-paidat"],
    filter: ELAKE,
  },
  {
    path: "/lahjat/isoisalle",
    name: "Lahja isoisälle",
    group: "lahjat",
    title: "Hauska lahja isoisälle | Huumorikauppa",
    description:
      "Lahja isoisälle tai vaarille: ukki- ja pappa-paidat, Museokamaa, eläkeläisen hupparit ja kalastusaiheiset paidat. Sopii joululahjaksi ja synttäreille.",
    h1: "Hauskat lahjat isoisälle",
    intro: [
      "Hauska lahja isoisälle on paita tai huppari, jossa lukee ukki tai pappa, sillä teksti kertoo suoraan, keneltä lahja tulee.",
      "Eläkkeellä olevalle isoisälle sopivat Museokamaa- ja eläkeläisaiheet, kalastavalle KALAMIES. Vaari-tekstiä valikoimassa ei ole, joten vaarille valitse personoitava Lempinimi-paita omalla tekstillä.",
      `Syntymäpäivälahjaksi tilaa vähintään kolme viikkoa ennen juhlaa. Joululahjaksi: ${D.charAt(0).toLowerCase()}${D.slice(1)}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja isoisälle?",
        a: "Ukki- tai pappa-paita tai -huppari. Teksti kertoo, että lahja tulee lapsenlapsilta.",
      },
      {
        q: "Mikä on hauska joululahja isoisälle?",
        a: `Huppari, koska sitä käytetään talvella. ${D}`,
      },
      {
        q: "Onko vaari-paitoja?",
        a: "Valmista vaari-tekstiä ei ole. Personoitavaan Lempinimi-paitaan kirjoitat itse tekstin, esimerkiksi vaarin lempinimen.",
      },
      {
        q: "Mitä antaa isoisälle, joka kalastaa?",
        a: "KALAMIES-paidan tai Huonokin päivä kalassa -paidan. Lisää harrastuspaitoja on sivulla Hauskat lahjat harrastajalle.",
      },
    ],
    related: ["/joululahja-papalle", "/isanpaivalahja", "/lahjat/70-vuotiaalle", "/elakelahjat", "/lahjat/isoaidille"],
    categories: ["t-paidat", "hupparit"],
    filter: any(PAPPA_ALL, theme(/lempinimi/)),
  },
  {
    path: "/lahjat/isoaidille",
    name: "Lahja isoäidille",
    group: "lahjat",
    title: "Hauska lahja isoäidille | Huumorikauppa",
    description:
      "Lahja isoäidille: omalla tekstillä painettu koriste sekä eläkeläisen paidat ja hupparit. Sopii joululahjaksi ja syntymäpäiville.",
    h1: "Hauskat lahjat isoäidille",
    intro: [
      "Hauska lahja isoäidille on tuote, jossa on lastenlasten oma tervehdys, kuten omalla tekstillä painettu huppari, paita tai koriste.",
      "Valmiita mummo- tai isoäiti-tekstejä valikoimassa ei ole. Siksi tälle sivulle on koottu Oma teksti/kuva -tuotteet, joihin kirjoitetaan oma teksti tai kuvatoive, sekä eläkeläisaiheiset paidat, jotka sopivat isoäidille yhtä hyvin kuin isoisälle.",
      `Syntymäpäivälahjaksi tilaa vähintään kolme viikkoa etukäteen. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja isoäidille?",
        a: "Omalla tekstillä painettu tuote, kuten huppari tai koriste, jossa on lastenlasten tervehdys.",
      },
      {
        q: "Mikä on hauska joululahja isoäidille?",
        a: `Koriste tai huppari lastenlasten tekstillä. ${D}`,
      },
      {
        q: "Kuinka teksti lisätään?",
        a: "Kirjoita teksti tai kuvatoive tuotesivun kenttään ennen ostoskoriin lisäämistä. Kenttään mahtuu 200 merkkiä.",
      },
      {
        q: "Löytyykö isoäidille huumoripaitoja?",
        a: "Eläkeläisaiheiset paidat ja hupparit, kuten Eläkeläinen, aamuherätys vapaaehtoinen.",
      },
    ],
    related: ["/joululahja-mummolle", "/lahjat/isoisalle", "/lahjat/60-vuotiaalle-naiselle", "/joululahja-aidille"],
    categories: ["t-paidat", "hupparit"],
    filter: MUMMO,
  },
  {
    path: "/lahjat/siskolle",
    name: "Lahja siskolle",
    group: "lahjat",
    title: "Hauska lahja siskolle | Huumorikauppa",
    description:
      "Lahja siskolle syntymäpäiväksi tai jouluksi: slay queen- ja ikävuosipaidat, hupparit sekä sisarusten oma vitsi koristeessa tai paidassa.",
    h1: "Hauskat lahjat siskolle",
    intro: [
      "Hauska lahja siskolle on paita tai pikkulahja, jossa on sisarusten oma vitsi tai teksti, jonka sisko pukisi itse päälleen, kuten slay queen.",
      "Syntymäpäivälahjaksi siskolle sopii ikävuosipaita, jos hän täyttää pyöreitä, esimerkiksi 30v paranen iän myötä kuin viini tai 40 ja fabulous. Lapsuuden sisäpiirin vitsin saat Oma teksti/kuva -koristeeseen tai -paitaan.",
      `Jos sisko on äiti, sopii myös Super äiskä -huppari. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja siskolle?",
        a: "Paita tai pikkulahja, jossa on sisarusten yhteinen vitsi tai siskon oma tyyli, kuten slay queen.",
      },
      {
        q: "Mikä on hauska syntymäpäivälahja siskolle?",
        a: "Ikävuosipaita, jos hän täyttää pyöreitä, tai omalla tekstillä painettu tuote.",
      },
      {
        q: "Löytyykö pieni lahja siskolle?",
        a: "Koriste on t-paitaa edullisempi, ja siihen saa oman tekstin.",
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/lahjat/veljelle", "/hauskat-lahjat-naiselle", "/lahjat/joululahjaksi-naiselle", "/joululahja-kaverille"],
    categories: ["t-paidat", "hupparit"],
    filter: SISKO,
  },
  {
    path: "/lahjat/veljelle",
    name: "Lahja veljelle",
    group: "lahjat",
    title: "Hauska lahja veljelle | Huumorikauppa",
    description:
      `Lahja veljelle syntymäpäiväksi tai jouluksi: meemipaidat, Kalju, oispa kaljaa sekä pelaajan ja kuntosalin paidat ja hupparit. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauskat lahjat veljelle",
    intro: [
      "Hauska lahja veljelle on paita, joka nauraa hänen jutuilleen niin kuin vain sisarus voi: kalju, kuntosalilla ohitettu jalkapäivä tai loputon pelaaminen.",
      "Aikuiselle veljelle sopivat meemit kuten se oli tonnin seteli ja oispa kaljaa sekä harrastuspaidat. Jos veli on jo isä, isän joululahjasivulla on iskä- ja isäntäpaidat.",
      `Jos et tiedä veljen kokoa, huppari on t-paitaa varmempi valinta. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja veljelle?",
        a: "Paita, joka nauraa hänen omille jutuilleen, kuten Kalju, Jalkapäivä ohitettu jälleen tai Just One More Level.",
      },
      {
        q: "Mikä on hauska lahja aikuiselle veljelle?",
        a: "Meemipaita kuten se oli tonnin seteli, tai harrastukseen liittyvä paita.",
      },
      {
        q: "Mitä jos en tiedä veljen kokoa?",
        a: "Valitse huppari, sillä väljä istuvuus ei haittaa hupparissa. Tilauksilla on 14 päivän peruutusoikeus.",
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/lahjat/siskolle", "/meemipaidat", "/hauskat-lahjat-miehelle", "/lahjat/harrastajalle"],
    categories: ["t-paidat", "hupparit"],
    filter: VELI,
  },
  {
    path: "/lahjat/puolisolle",
    name: "Lahja puolisolle",
    group: "lahjat",
    title: "Hauska lahja puolisolle ja kumppanille | Huumorikauppa",
    description:
      "Lahja tyttöystävälle tai poikaystävälle: I love my girlfriend- ja I love my boyfriend -paidat ja hupparit sekä omalla tekstillä painetut lahjat.",
    h1: "Hauskat lahjat puolisolle, tyttöystävälle ja poikaystävälle",
    intro: [
      "Hauska lahja poikaystävälle on I love my girlfriend -paita ja tyttöystävälle I love my boyfriend -paita tai -huppari: saaja pukee päälleen tekstin, joka kertoo, kenen kanssa hän on.",
      "Pitkään yhdessä olleille sopii omalla tekstillä painettu paita tai huppari, jossa on teidän oma lausahduksenne. Personoitavaan Lempinimi-paitaan painetaan nimi, jota vain sinä käytät.",
      `${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja poikaystävälle?",
        a: "I love my girlfriend -paita tai -huppari. Hän kantaa sitä, ja teksti viittaa sinuun.",
      },
      {
        q: "Mikä on hauska lahja tyttöystävälle?",
        a: "I love my boyfriend -huppari tai -paita, tai omalla tekstillä painettu tuote.",
      },
      {
        q: "Voiko lahjaan painaa oman tekstin?",
        a: "Voi. Oma teksti/kuva -tuotteissa ja Lempinimi-paidassa kirjoitat tekstin tuotesivulla, enintään 200 merkkiä.",
      },
      {
        q: "Ehtiikö lahja jouluksi?",
        a: `${D}`,
      },
    ],
    related: ["/joululahja-vaimolle", "/lahjat/joululahjaksi-miehelle", "/lahjat/joululahjaksi-naiselle", "/lahja-kaverille"],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [
      { href: "/blogi/joululahja-tyttoystavalle", label: "Opas: joululahja tyttöystävälle" },
    ],
    filter: PUOLISO,
  },
  {
    path: "/lahjat/vauvalle",
    name: "Lahja tuoreille vanhemmille",
    group: "lahjat",
    title: "Hauska lahja tuoreille vanhemmille | Huumorikauppa",
    description:
      "Lahja vauvaperheeseen tuoreille vanhemmille: äitiaiheiset paidat ja hupparit kuten Super äiskä sekä isäpaidat kuten Jos iskä ei osaa korjata sitä.",
    h1: "Hauskat lahjat tuoreille vanhemmille",
    intro: [
      "Hauska lahja vauvaperheeseen on paita tai huppari tuoreelle äidille tai isälle: vauva saa lahjoja joka tapauksesta, mutta vanhemmat ilahtuvat tekstistä, joka kuvaa heidän uutta arkeaan.",
      "Äidille sopivat äitiaiheiset paidat ja hupparit kuten Super äiskä, isälle esimerkiksi Jos iskä ei osaa korjata sitä tai personoitava isän paita, johon painetaan oma teksti. Ristiäisiin ja vauvakutsuille voi ostaa paidan kummallekin vanhemmalle, jolloin lahja huomioi molemmat. Huppari on valvottujen öiden ja vaunulenkkien vaate, joten se on käytössä heti. Jos lahja on tuoreelle mummolle tai papalle, katso isovanhempien omat sivut.",
      `Personoidut tuotteet valmistetaan antamasi tekstin mukaan, joten niitä peruutusoikeus ei koske. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, ja toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
    ],
    faqs: [
      {
        q: "Mitä antaa tuoreille vanhemmille?",
        a: "Äidille Super äiskä -paita tai -huppari ja isälle esimerkiksi Jos iskä ei osaa korjata sitä -paita. Isän paidan voi myös personoida omalla tekstillä.",
      },
      {
        q: "Sopiiko paita ristiäis- tai vauvakutsulahjaksi?",
        a: "Sopii. Moni ostaa paidan kummallekin vanhemmalle, jolloin lahja muistaa koko perheen eikä vain vauvaa.",
      },
      {
        q: "Voiko personoidun paidan palauttaa?",
        a: "Ei. Omalla tekstillä valmistettuja tuotteita peruutusoikeus ei koske, koska ne tehdään asiakkaan toiveiden mukaan. Muilla tuotteilla on 14 päivän peruutusoikeus.",
      },
      {
        q: "Kauanko toimitus kestää?",
        a: `Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta. Toimitus maksaa ${TOIMITUSMAKSU_TEKSTI} €, ja se on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
    ],
    related: ["/joululahja-aidille", "/isanpaivalahja", "/lahjat/isoaidille", "/lahjat/puolisolle"],
    categories: ["t-paidat", "hupparit"],
    filter: VAUVAPERHE,
    featured: inCategory("bodyt"),
  },
  {
    path: "/lahja-kaverille",
    name: "Lahja kaverille",
    group: "lahjat",
    title: "Hauska lahja kaverille tai ystävälle | Huumorikauppa",
    description:
      `Hauska lahja kaverille tai ystävälle: meemipaidat kuten oispa kaljaa ja Saatanan Tunarit, ystävä-koriste ja oma teksti. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauska lahja kaverille",
    intro: [
      "Hauska lahja kaverille on paita tai pikkulahja, jonka vitsi on teidän: meemi, jota toistatte, tai lausahdus, jonka vain te ymmärrätte.",
      "Ystävälle sopii keraaminen ystävä-koriste, ja oman sisäpiirin vitsin saat painettua Oma teksti/kuva -tuotteeseen. Pyöreitä vuosia täyttävälle kaverille on ikävuosipaitoja syntymäpäivälahjoissa.",
      `Aikuisten kaveriporukoissa toimivat oispa kaljaa ja Alkoholi tappaa hitaasti. Jos lahja annetaan nuoremmalle, valitse meemi ilman alkoholia. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja kaverille?",
        a: "Paita tai pikkulahja yhteisellä vitsillä, esimerkiksi meemipaita tai omalla tekstillä painettu tuote.",
      },
      {
        q: "Mikä on hauska lahja ystävälle?",
        a: "Ystävä-aiheinen keraaminen koriste tai oma teksti paidassa tai koristeessa.",
      },
      {
        q: "Mikä on edullinen lahja kaverille?",
        a: "Koriste on t-paitaa edullisempi. Alle 30 euron lahjat on koottu sivulle Hauskat lahjat alle 30 euroa.",
      },
      {
        q: "Mikä sopii kaverin synttärilahjaksi?",
        a: "Ikävuosipaita, jos hän täyttää pyöreitä, tai meemipaita. Ikävuosipaidat ovat sivulla Hauskat syntymäpäivälahjat.",
      },
    ],
    related: ["/joululahja-kaverille", "/meemipaidat", "/syntymapaivalahjat", "/lahjat/veljelle"],
    categories: ["t-paidat", "hupparit"],
    filter: KAVERI,
  },
  {
    path: "/lahjat/tyokaverille",
    name: "Lahja työkaverille",
    group: "lahjat",
    title: "Hauska lahja työkaverille | Huumorikauppa",
    description:
      "Mitä lahjaksi työkaverille? Toimistohuumorin paidat: palaverit, lounastauko, etätyö, tiimipelaaja ja asiakaspalvelu. Sopii synttäreille ja läksiäisiin.",
    h1: "Hauskat lahjat työkaverille",
    intro: [
      "Työkaverille sopii lahjaksi toimistohuumorin paita, jonka teksti nauraa työlle eikä työkaverille, kuten Tämäkin olisi voinut olla sähköposti tai Tärkeintä työssä on lounastauko.",
      "Ammatin mukaan valittu paita osuu tarkemmin: asiakaspalvelijalle, myyntimiehelle ja etätöitä tekevälle on omat tekstinsä, ja muut ammatit löytyvät ammattipaidoista. Pitkän uran tehneelle sopii personoitava Alalla X vuotta -paita.",
      `Läksiäisiin eläkkeelle jäävälle sopivat eläkelahjat. Koko työporukan tilaus: toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
    ],
    faqs: [
      {
        q: "Mitä lahjaksi työkaverille?",
        a: "Toimistohuumorin paita, jonka teksti koskee työtä, kuten palavereja, lounastaukoa tai etätyötä.",
      },
      {
        q: "Mikä on hauska syntymäpäivälahja työkaverille?",
        a: "Toimistohuumorin paita tai ikävuosipaita, jos hän täyttää pyöreitä.",
      },
      {
        q: "Mikä sopii läksiäislahjaksi?",
        a: "Personoitava Alalla X vuotta -paita tai eläkkeelle lähtevälle eläkeläispaita.",
      },
      {
        q: "Voiko lahjat tilata usealle kerralla?",
        a: `Voi. Lisää tuotteet samaan ostoskoriin. Toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
    ],
    related: ["/joululahja-tyokaverille", "/ammattipaidat", "/elakelahjat", "/lahjat/pomolle"],
    categories: ["t-paidat", "hupparit"],
    filter: any(TYO, UUSI_AMMATTI),
  },
  {
    path: "/isanpaivalahja",
    name: "Isänpäivälahja",
    group: "lahjat",
    title: "Isänpäivälahja 2026: ideat joka isälle | Huumorikauppa",
    description:
      "Isänpäivälahja kalastajalle, mökkeilijälle, grillaajalle, eläkeläiselle, isoisälle, nuorelle isälle tai työmiehelle. Isänpäivä on su 8.11.2026.",
    h1: "Isänpäivälahja isän tyypin mukaan",
    intro: [
      "Isänpäivälahjaksi sopii paita tai huppari, jonka teksti osuu isän omaan juttuun: kalastajalle KALAMIES, mökkeilijälle Mökki on terapiaa, grillaajalle Grillimestari ja eläkeläiselle Olen eläkkeellä.",
      "Isoisälle valitse pappa- tai ukki-paita, nuorelle isälle personoitava isä-paita tai Jos iskä ei osaa korjata sitä -huppari. Työmiehelle on oman alan paitoja sähköasentajalle, putkimiehelle, rakennusmiehelle ja maanviljelijälle.",
      isanpaivaLause(),
    ],
    faqs: [
      {
        q: "Mikä on hyvä isänpäivälahja?",
        a: "Paita tai huppari, jonka teksti liittyy isän harrastukseen, työhön tai elämänvaiheeseen. Kalastajalle KALAMIES tai Kala pääsi tällä kertaa, mökkeilijälle Mökki on terapiaa ja eläkeläiselle Olen eläkkeellä.",
      },
      {
        q: "Mitä antaa isänpäivänä isoisälle?",
        a: "Pappa- tai ukki-paidan tai -hupparin, josta näkee heti, keneltä lahja tulee. Lisää ideoita on sivulla Hauskat lahjat isoisälle.",
      },
      {
        q: "Mikä isänpäivälahja sopii nuorelle isälle?",
        a: "Personoitava isä-paita, johon kirjoitat oman tekstin, esimerkiksi lapsen nimen. Toinen vaihtoehto on Jos iskä ei osaa korjata sitä, joka sopii kaiken itse korjaavalle isälle.",
      },
      {
        q: "Mitä antaa isälle, jolla on jo kaikkea?",
        a: "Personoitavan paidan omalla tekstillä tai harrastuspaidan. Kalastus-, metsästys-, grilli- ja mökkipaidat on koottu sivulle Hauskat lahjat harrastajalle.",
      },
      {
        q: "Milloin isänpäivälahja pitää tilata?",
        a: isanpaivaLause(),
      },
    ],
    related: [
      "/hauska-isanpaivalahja",
      "/joululahja-isalle",
      "/lahjat/isoisalle",
      "/lahjat/harrastajalle",
      "/elakelahjat",
      "/ammattipaidat",
    ],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [{ href: "/blogi/hauskat-isanpaivalahjat-opas", label: "Opas: hauskat isänpäivälahjat" }],
    filter: ISA_TYYPIT,
    featured: ISA_UUDET_ISANPAIVA,
  },
  {
    path: "/hauska-isanpaivalahja",
    name: "Hauska isänpäivälahja",
    group: "lahjat",
    title: "Hauska isänpäivälahja 2026 | Huumorikauppa",
    description:
      "Hauska isänpäivälahja setähuumorilla: Isäntä- ja Museokamaa-paidat sekä iskä-vitsit hupparissa. Isänpäivä on su 8.11.2026.",
    h1: "Hauska isänpäivälahja",
    intro: [
      "Hauska isänpäivälahja on paita tai huppari, jossa on isän oma vitsi: Isäntä, Museokamaa tai Jos iskä ei osaa korjata sitä.",
      "Setähuumori toimii, kun isä nauraa vitsille itse. Kaiken itse korjaavalle isälle sopii Jos iskä ei osaa korjata sitä ja kalajuttujen kertojalle Kala pääsi tällä kertaa tai Huonokin päivä kalassa on parempi kuin hyvä päivä töissä.",
      `${isanpaivaLause()} Jos haluat valita lahjan isän harrastuksen tai elämänvaiheen mukaan, katso sivu Isänpäivälahja isän tyypin mukaan.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska isänpäivälahja?",
        a: "Paita tai huppari, jossa on isän oma vitsi, esimerkiksi Isäntä, Museokamaa tai Jos iskä ei osaa korjata sitä.",
      },
      {
        q: "Mitä setähuumori tarkoittaa?",
        a: "Kuivaa ja itseironista huumoria, jossa vitsi kohdistuu kertojaan itseensä: kaljuun, ikään, grillitaitoihin tai siihen, että isä korjaa kaiken itse. Lisää tällaisia paitoja on sivulla Setämiespaidat.",
      },
      {
        q: "Mikä paita sopii isälle, joka kertoo isävitsejä?",
        a: "Paita, jonka teksti on itsessään isävitsi, kuten Museokamaa tai Grillimestari, sää ei estä. Isä saa vitsin mukaansa joka kerta, kun pukee paidan päälle.",
      },
      {
        q: "Loukkaako kalju- tai ikävitsi isää?",
        a: "Ei, kun isä vitsailee asiasta itsekin. Jos et ole varma, valitse vitsi isän harrastuksesta, esimerkiksi Kala pääsi tällä kertaa.",
      },
      {
        q: "Onko isänpäivälahjaksi huppareita?",
        a: "On. Useimmat isävitsit, kuten Isäntä ja Jos iskä ei osaa korjata sitä, ovat sekä t-paitana että hupparina.",
      },
      {
        q: "Paljonko hauska isänpäivälahja maksaa?",
        a: `T-paidat maksavat ${HINTA.tpaitaHaarukka}, hupparit alkaen ${HINTA.huppariAlkaen} ja personoitu paita nimellä ja iällä ${HINTA.personoitu}. Toimitus on ${TOIMITUSMAKSU_TEKSTI} € ja ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
      },
    ],
    related: [
      "/isanpaivalahja",
      "/setamiespaidat",
      "/joululahja-isalle",
      "/lahjat/isoisalle",
      "/hauskat-lahjat-miehelle",
    ],
    categories: ["t-paidat", "hupparit"],
    extraLinks: [{ href: "/blogi/hauskat-isanpaivalahjat-opas", label: "Opas: hauskat isänpäivälahjat" }, { href: "/personoitu-paita", label: "Personoitu paita nimellä ja iällä" }],
    filter: ISA_VITSIT,
    featured: ISA_UUDET_ISANPAIVA,
  },
  {
    path: "/hauskat-lahjat-miehelle",
    name: "Lahjat miehelle",
    group: "lahjat",
    title: "Hauskat lahjat miehelle | Huumorikauppa",
    description:
      `Hauska lahja miehelle: Isäntä-, Kalju-, Amatimies- ja kalastuspaidat sekä hupparit isälle, kaverille, puolisolle ja isoisälle. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauskat lahjat miehelle",
    intro: [
      "Hauska lahja miehelle on paita tai huppari, jonka teksti liittyy hänen harrastukseensa tai rooliinsa, kuten Isäntä, Kalju, KALAMIES tai Museokamaa.",
      "Valitse ensin, kenelle lahja on: isälle sopivat iskä- ja isäntätekstit, puolisolle I love my girlfriend -paita ja isoisälle ukki- ja pappa-paidat. Jokaiselle on oma, tarkemmin rajattu lahjasivunsa.",
      `Miehelle, jolla on jo kaikkea, valitse personoitava paita. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää, ja toimitus on ilmainen kahdesta tuotteesta tai ${ILMAINEN_RAJA_TEKSTI} eurosta.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja miehelle?",
        a: "Paita tai huppari, jonka teksti kuvaa häntä, esimerkiksi Isäntä, Kalju, Amatimies tai KALAMIES.",
      },
      {
        q: "Mitä antaa miehelle, jolla on jo kaikkea?",
        a: "Personoitavan paidan, johon lisätään hänen nimensä tai lempinimensä. Ne ovat sivulla Joululahja miehelle, jolla on kaikki.",
      },
      {
        q: "Onko hauskoja lahjoja harrastajalle?",
        a: "On. Kalastus-, metsästys-, mökki-, peli- ja urheilupaidat on koottu sivulle Hauskat lahjat harrastajalle.",
      },
      {
        q: "Mikä on hauska lahja miehelle alle 30 eurolla?",
        a: "T-paita. Kaikki alle 30 euron lahjat ovat sivulla Hauskat lahjat alle 30 euroa.",
      },
    ],
    related: [
      "/lahjat/joululahjaksi-miehelle",
      "/setamiespaidat",
      "/lahjat/harrastajalle",
      "/joululahja-miehelle-jolla-on-kaikki",
      "/hauskat-lahjat-naiselle",
    ],
    categories: ["t-paidat", "hupparit"],
    filter: MIES,
  },
  {
    path: "/hauskat-lahjat-naiselle",
    name: "Lahjat naiselle",
    group: "lahjat",
    title: "Hauska lahja naiselle: paidat ja hupparit | Huumorikauppa",
    description:
      `Hauska lahja naiselle: Super äiskä, slay queen, äiti- ja ikävuosipaidat sekä omalla tekstillä painettu koriste. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauskat lahjat naiselle",
    intro: [
      "Hauska lahja naiselle on tuote, jonka teksti on hänen puolellaan: Super äiskä äidille, slay queen ystävälle tai 40 ja fabulous pyöreitä vuosia täyttävälle.",
      "Huumorilahja naiselle onnistuu, kun vitsi kehuu tai liioittelee eikä koske ulkonäköä. Perheen oman jutun saat Oma teksti/kuva -tuotteeseen, jota on koristeena ja vaatteina.",
      `Rajatummat oppaat on tehty äidille, vaimolle, siskolle ja isoäidille. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja naiselle?",
        a: "Tuote, jonka teksti kehuu tai sopii saajan elämään, esimerkiksi Super äiskä, slay queen tai 40 ja fabulous.",
      },
      {
        q: "Millainen huumorilahja ei loukkaa naista?",
        a: "Teksti, joka koskee roolia tai asennetta eikä ulkonäköä. Ikävitsit kannattaa valita vain, jos saaja vitsailee iästään itse.",
      },
      {
        q: "Voiko lahjaan painaa oman tekstin?",
        a: "Voi. Oma teksti/kuva -tuotteissa kirjoitat tekstin tai kuvatoiveen tuotesivulla, enintään 200 merkkiä.",
      },
      {
        q: "Mikä on edullinen lahja naiselle?",
        a: "T-paita tai koriste. Kaikki alle 30 euron lahjat ovat sivulla Hauskat lahjat alle 30 euroa.",
      },
    ],
    related: [
      "/lahjat/joululahjaksi-naiselle",
      "/joululahja-aidille",
      "/lahjat/siskolle",
      "/joululahja-vaimolle",
      "/hauskat-lahjat-miehelle",
    ],
    categories: ["hupparit", "t-paidat"],
    filter: any(NAINEN, OMA_KOTIIN),
  },
  {
    path: "/syntymapaivalahjat",
    name: "Syntymäpäivälahjat",
    group: "lahjat",
    title: "Hauskat syntymäpäivälahjat | Huumorikauppa",
    description:
      `Hauska syntymäpäivälahja 30-, 40-, 50-, 60- tai 70-vuotiaalle: ikävuosipaidat ja -hupparit miehelle ja naiselle. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauskat syntymäpäivälahjat",
    intro: [
      "Hauska syntymäpäivälahja on ikävuosipaita tai -huppari, jossa juhlijan uusi ikä on vitsinä: 30 ja liian vanha tyhmyyksiin (teen ne silti), 40v ei vanha, vintage tai 60v takuu mennyt, toimii silti.",
      "Ikävuosipaitoja on 30-, 40-, 50-, 60- ja 70-vuotiaille. Valitse teksti juhlijan luonteen mukaan: itseironinen juhlija nauraa selkävaivoille, toinen arvostaa kehua kuten 50 vuotta nuori.",
      `Synttärilahja kannattaa tilata vähintään kolme viikkoa ennen juhlia, sillä toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska syntymäpäivälahja?",
        a: "Ikävuosipaita tai -huppari, jonka teksti tekee juhlijan iästä vitsin, esimerkiksi 30v selkä alkaa jo rusahdella.",
      },
      {
        q: "Mikä on hauska syntymäpäivälahja miehelle?",
        a: "Ikävuosipaita. Miehille rajatut sivut on tehty 40-, 50- ja 60-vuotiaille, ja ne löytyvät sivun alalaidasta.",
      },
      {
        q: "Onko ikävuosipaitoja jokaiselle iälle?",
        a: "Paitoja on 30-, 40-, 50-, 60- ja 70-vuotiaille. Muuhun ikään sopii Oma teksti/kuva -paita, johon kirjoitat juhlijan iän.",
      },
      {
        q: "Kuinka ajoissa synttärilahja pitää tilata?",
        a: `Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää tilauksesta, joten tilaa vähintään kolme viikkoa ennen juhlia.`,
      },
    ],
    related: [
      "/lahjat/40-vuotiaalle-miehelle",
      "/lahjat/50-vuotiaalle-miehelle",
      "/lahjat/60-vuotiaalle-naiselle",
      "/lahjat/70-vuotiaalle",
      "/lahja-kaverille",
    ],
    categories: ["t-paidat", "hupparit"],
    filter: ANY_AGE,
  },
  {
    path: "/lahjat/harrastajalle",
    name: "Lahjat harrastajalle",
    group: "lahjat",
    title: "Hauskat lahjat harrastajalle | Huumorikauppa",
    description:
      `Lahja kalastajalle, metsästäjälle, mökkeilijälle, pelaajalle tai golfaajalle: harrastuspaidat ja -hupparit huumorilla. Toimitus ${TOIMITUSAIKA_TEKSTI} arkipäivässä.`,
    h1: "Hauskat lahjat harrastajalle",
    intro: [
      "Hauska lahja harrastajalle on paita tai huppari, jonka vitsi on lajin sisäpiiriä: kalastajalle Kala pääsi tällä kertaa, metsästäjälle Ei ole kiire, olen metsässä ja pelaajalle Just One More Level.",
      "Valikoimassa on paidat kalastukseen, pilkkimiseen, metsästykseen, mökkeilyyn, golfiin, juoksuun, kuntosalille, pyöräilyyn, lumilautailuun, retkeilyyn, avantouintiin, grillaamiseen, valokuvaukseen ja kitaransoittoon sekä koiranomistajille. Kuhunkin lajiin on yksi tai muutama malli, joten ne on koottu yhdelle sivulle.",
      `Jos harrastusta ei löydy listalta, personoitavaan Harrastusmestari-paitaan kirjoitat lajin itse. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää. ${D}`,
    ],
    faqs: [
      {
        q: "Mikä on hauska lahja kalastajalle?",
        a: "KALAMIES, Kala pääsi tällä kertaa ja Huonokin päivä kalassa -paita tai -huppari. Pilkkijälle on oma paitansa.",
      },
      {
        q: "Mikä on hauska lahja metsästäjälle tai mökkeilijälle?",
        a: "Metsästäjälle Ei ole kiire, olen metsässä -huppari ja mökkeilijälle Mökki on terapiaa -huppari.",
      },
      {
        q: "Mikä on hauska lahja pelaajalle?",
        a: "Just One More Level -paita. Lumilautailijalle on Gravity Is Just A Suggestion -huppari.",
      },
      {
        q: "Entä jos harrastusta ei löydy?",
        a: "Personoitavaan Harrastusmestari-paitaan kirjoitat lajin tai oman tekstin tuotesivulla.",
      },
    ],
    related: [
      "/joululahja-miehelle-jolla-on-kaikki",
      "/lahjat/veljelle",
      "/joululahja-isalle",
      "/suomalainen-huumori-paidat",
      ...SARJA_SIVUT,
    ],
    categories: ["t-paidat", "hupparit"],
    filter: HARRASTUS,
  },
  // 29.10.2026: harrastus- ja ammattisarjojen sivut (src/data/landingPagesSarjat.ts)
  ...sarjaPages,
  {
    path: "/ammattipaidat",
    name: "Ammattipaidat",
    group: "tuotteet",
    title: "Hauskat ammattipaidat | Huumorikauppa",
    description:
      "Hauskat ammattipaidat: sähköasentaja, putkimies, poliisi, palomies, kokki, koodari, parturi, siivooja ja muut. Lahja työkaverille tai valmistuneelle.",
    h1: "Hauskat ammattipaidat",
    intro: [
      "Hauska ammattipaita on t-paita tai huppari, jonka vitsi tulee ammatin arjesta, kuten sähköasentajan Ei kosketa märkänä tai koodarin Ei se ole bugi, se on feature.",
      "Valikoimassa on paidat sähköasentajalle, putkimiehelle, rakentajalle, maanviljelijälle, poliisille, palomiehelle, kokille, parturille, siivoojalle, linja-autonkuljettajalle, myyntimiehelle, asiakaspalvelijalle ja koodarille sekä uudet mallit sairaanhoitajalle, lähihoitajalle, opettajalle, varhaiskasvattajalle, kuskille, rekkakuskille, IT-tuelle ja insinöörille. Jos omaa ammattia ei löydy, personoitavaan Alalla X vuotta- tai työsankari-paitaan kirjoitat ammatin ja oman tekstin.",
      `Ammattipaita on lahja valmistuneelle, työkaverille tai pitkän uran tehneelle. Toimitusaika on ${TOIMITUSAIKA_TEKSTI} arkipäivää.`,
    ],
    faqs: [
      {
        q: "Mikä on hauska ammattipaita?",
        a: "Paita, jonka teksti tulee ammatin arjesta, kuten putkimiehen Löytää aina lekkauksen tai poliisin Lain käsi myös kahvitunnilla.",
      },
      {
        q: "Onko opettajalle tai sairaanhoitajalle ammattipaitaa?",
        a: "On. Opettajalle Opettaja. Kyllä, näin sen ja sairaanhoitajalle Sairaanhoitaja. Kahvi on ensiapua. Muille aloille sopii personoitava Alalla X vuotta -paita omalla tekstillä.",
      },
      {
        q: "Mikä on hauska lahja vastavalmistuneelle?",
        a: "Oman alan ammattipaita, tai personoitava paita, johon painetaan uusi ammattinimike.",
      },
      {
        q: "Voiko paitaan painaa työpaikan nimen?",
        a: "Voi. Personoitavissa paidoissa kirjoitat tekstin tuotesivulla, enintään 200 merkkiä.",
      },
    ],
    related: ["/ammatit", "/lahjat/tyokaverille", "/joululahja-tyokaverille", "/lahjat/pomolle", "/lahjat/harrastajalle"],
    categories: ["t-paidat", "hupparit"],
    filter: AMMATTI,
  },
  // 2.11.2026: aihesivut /olut, /sauna ja /ammatit (src/data/landingPagesAiheet.ts)
  ...AIHE_SIVUT,
];

// ── Lahjahakujen sivut ja oppaat (2.11.2026, src/data/lahjaoppaat2026.ts) ─────────────────────────────────────

const joukko = (polku: string) => new Set(LAHJAOPPAAT[polku]?.tuotteet ?? []);
const JOULUTUOTE = (p: LandingProduct) => (/-(jouluun|pikkujouluihin)$/.test(p.slug) || /joulu|pikkujoul|tonttu|glögi|kinkku/.test(lower(p))) && !looksLikeMug(p);
const IKA = (n: number) => (p: LandingProduct) => new RegExp(`^${n}(v|-vuotta|-ja)?-`).test(p.slug) && !looksLikeMug(p);
const omat = (polku: string, lisa: (p: LandingProduct) => boolean = () => false) => {
  const s = joukko(polku);
  return (p: LandingProduct) => s.has(p.slug) || lisa(p);
};
const ensin = (polku: string) => {
  const s = joukko(polku);
  return (p: LandingProduct) => s.has(p.slug);
};
const uusi = (polku: string, name: string, group: LandingGroup, related: string[], filter: (p: LandingProduct) => boolean): LandingPageDef => {
  const o = LAHJAOPPAAT[polku];
  return {
    path: polku, name, group, title: o.title!, description: o.description!, h1: o.h1!, intro: o.intro, faqs: o.faqs,
    related, categories: ["t-paidat", "hupparit"], filter, featured: ensin(polku), opas: o.opas, maxTuotteita: 20,
  };
};

const JOULUMALLISTO = new Set<string>(JOULUMALLISTO_SLUGIT);

const UUDET_LAHJASIVUT: LandingPageDef[] = [
  {
    path: "/joulu",
    name: "Joulumallisto 2026",
    group: "joulu",
    title: "Joulumallisto 2026: hauskat joulupaidat | Huumorikauppa",
    description: "Joulumallisto 2026: 40 uutta huumorimallia jouluun, pikkujouluihin ja kaamokseen t-paitoina ja huppareina. Painetaan tilauksesta EU:ssa.",
    h1: "Joulumallisto 2026",
    intro: [
      "Joulumallistossa on 40 uutta huumorimallia t-paitoina ja huppareina: tonttuja, joulusiivousta, anoppi jouluna, joulukinkkua, glögiä, lahjapaniikkia, marraskuun pimeyttä ja kaamosta.",
      "Tummilla paidoilla teksti on valkoinen ja vaaleilla musta, joten jokainen teksti erottuu. Mallistossa ovat myös aiemmat joulu- ja pikkujoulupaidat.",
    ],
    faqs: [
      { q: "Mitä joulumallistossa on?", a: "40 uutta huumorimallia jouluun, pikkujouluihin, marraskuuhun ja kaamokseen, jokainen t-paitana ja huppareina, sekä aiemmat joulupaidat." },
      { q: "Paljonko joulupaita maksaa?", a: "Uudet t-paidat maksavat 27,90 € ja hupparit 52,90 € (3XL 59,90 €)." },
      { q: "Ehtiikö paita jouluksi?", a: "Joulun viimeiset tilauspäivät näkyvät sivuston yläpalkissa, tuotesivulla ja kassalla. Lahjakortti toimitetaan heti tulostettavana PDF:nä." },
      { q: "Missä paidat painetaan?", a: "Tilauksesta EU:ssa: t-paidat Tšekissä ja hupparit Ranskassa." },
    ],
    related: ["/joululahjat", "/hauska-joululahja", "/pikkujoululahja-alle-30-euroa", "/joululahja-anopille", "/lahjat/pikkujouluihin"],
    categories: ["t-paidat", "hupparit"],
    filter: JOULUTUOTE,
    featured: (p) => JOULUMALLISTO.has(p.slug),
    maxTuotteita: 120,
  },
  uusi("/joululahja-anopille", "Joululahja anopille", "joulu",
    ["/joululahjat", "/lahjat/joululahjaksi-naiselle", "/joululahja-aidille", "/hauska-joululahja"], omat("/joululahja-anopille", JOULUTUOTE)),
  uusi("/hauska-joululahja", "Hauska joululahja", "joulu",
    ["/joululahjat", "/lahjat/joululahjaksi-miehelle", "/lahjat/joululahjaksi-naiselle", "/joululahja-anopille", "/pikkujoululahja-alle-30-euroa"],
    omat("/hauska-joululahja", JOULUTUOTE)),
  uusi("/pikkujoululahja-alle-30-euroa", "Pikkujoululahja alle 30 €", "joulu",
    ["/lahjat/pikkujouluihin", "/lahjat/alle-30-euroa", "/hauska-joululahja", "/joululahja-tyokaverille"],
    omat("/pikkujoululahja-alle-30-euroa", (p) => JOULUTUOTE(p) && p.price < 30)),
  uusi("/40-vuotislahja", "40-vuotislahja", "lahjat",
    ["/lahjat/40-vuotiaalle-miehelle", "/50-vuotislahja", "/syntymapaivalahjat", "/lahja-kaverille"], omat("/40-vuotislahja", IKA(40))),
  uusi("/50-vuotislahja", "50-vuotislahja", "lahjat",
    ["/lahjat/50-vuotiaalle-miehelle", "/lahjat/50-vuotiaalle-naiselle", "/40-vuotislahja", "/60-vuotislahja"], omat("/50-vuotislahja", IKA(50))),
  uusi("/60-vuotislahja", "60-vuotislahja", "lahjat",
    ["/lahjat/60-vuotiaalle-miehelle", "/lahjat/60-vuotiaalle-naiselle", "/50-vuotislahja", "/joululahja-elakelaiselle"], omat("/60-vuotislahja", IKA(60))),
  // 5.11.2026 hakudatan aukot: "läksiäislahja työkaverille" (sijainti 20) ja "joululahja opettajalle" (18).
  uusi("/laksiaislahja", "Läksiäislahja", "lahjat",
    ["/lahjat/tyokaverille", "/elakelahjat", "/lahjat/pomolle", "/joululahja-tyokaverille"],
    omat("/laksiaislahja", (p) => (TYO(p) || /eläk|vapautunut/.test(lower(p))) && !looksLikeMug(p))),
  uusi("/joululahja-opettajalle", "Joululahja opettajalle", "joulu",
    ["/joululahjat", "/joululahja-tyokaverille", "/hauska-joululahja", "/pikkujoululahja-alle-30-euroa"],
    omat("/joululahja-opettajalle", (p) => (/opettaja|varhaiskasvat/.test(lower(p)) || JOULUTUOTE(p)) && !looksLikeMug(p))),
];

/** Olemassa oleviin hakusivuihin opas, uusi intro ja lisä-UKK (sekä tarkennettu otsikko, jos annettu). */
function lisaaOppaat(sivut: LandingPageDef[]): LandingPageDef[] {
  return sivut.map((p) => {
    const o = LAHJAOPPAAT[p.path];
    if (!o || p.opas) return p;
    // h1 pysyy ennallaan (linkit ja murupolut); UKK enintään 6 (src/seo/landing.test.ts).
    // Otsikko ja kuvaus vaihtuvat vain, jos vanhasta otsikosta puuttuu lahja-hakusana (esim. "Hauska t-paita kalastajalle").
    const uusiOtsikko = !!o.title && !/lahj/i.test(p.title);
    return { ...p, title: uusiOtsikko ? o.title! : p.title, description: uusiOtsikko && o.description ? o.description : p.description, intro: o.intro,
      faqs: [...p.faqs, ...o.faqs].slice(0, 6), opas: o.opas, maxTuotteita: 20 };
  });
}

/**
 * Ammatti- ja harrastussivut /paidat/<slug> (2.11.2026, src/data/ammattisivut): hub-sivut /ammatit ja
 * /lahjat/harrastajalle linkittävät niihin.
 */
function lisaaAmmattisivuLinkit(sivut: LandingPageDef[]): LandingPageDef[] {
  return sivut.map((p) => {
    const linkit = p.path === "/ammatit" ? AMMATTISIVU_LINKIT.ammatti : p.path === "/lahjat/harrastajalle" ? AMMATTISIVU_LINKIT.harrastus : null;
    return linkit ? { ...p, extraLinks: [...(p.extraLinks ?? []), ...linkit] } : p;
  });
}

export const landingPages: LandingPageDef[] = [
  ...lisaaAmmattisivuLinkit(lisaaOppaat([...PERUSSIVUT, ...UUDET_LAHJASIVUT])),
  ...AMMATTI_SIVUT,
];

/** Polku, johon vanha polku ohjautuu (tai polku itse). */
export function resolveLandingRedirect(path: string): string {
  let decoded = path;
  try {
    decoded = decodeURI(path);
  } catch {
    // jätetään sellaisenaan
  }
  return LANDING_REDIRECTS[decoded] ?? LANDING_REDIRECTS[path] ?? path;
}

const BY_PATH = new Map(landingPages.map((p) => [p.path, p]));

export function getLandingPage(path: string): LandingPageDef | undefined {
  return BY_PATH.get(path.replace(/\/+$/, "") || "/");
}

export function isLandingPath(path: string): boolean {
  return BY_PATH.has(path);
}

const SORT_CATEGORY_HUPPARIT: Record<string, number> = { hupparit: 0 };

/** Sivun tuotteet suodatettuna ja järjestettynä. Kaupunkituotteet aina viimeisenä. */
export function selectLandingProducts<T extends LandingProduct>(page: LandingPageDef, products: T[]): T[] {
  const matched = products.filter((p) => !looksLikeMug(p) && page.filter(p));
  const indexed = matched.map((p, i) => ({ p, i }));
  indexed.sort((a, b) => {
    const city = Number(isCityProduct(a.p)) - Number(isCityProduct(b.p));
    if (city !== 0) return city;
    if (page.featured) {
      const f = Number(page.featured(b.p)) - Number(page.featured(a.p));
      if (f !== 0) return f;
    }
    if (page.sort === "hupparit-first") {
      const h = (SORT_CATEGORY_HUPPARIT[a.p.category] ?? 1) - (SORT_CATEGORY_HUPPARIT[b.p.category] ?? 1);
      if (h !== 0) return h;
    }
    if (page.sort === "price-desc") {
      const d = Number(b.p.price) - Number(a.p.price);
      if (d !== 0) return d;
    }
    return getPriorityRank(a.p) - getPriorityRank(b.p) || a.i - b.i;
  });
  return indexed.map((x) => x.p);
}
