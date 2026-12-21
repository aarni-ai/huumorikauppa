/**
 * Ostoskorin laskenta selaimessa: ilmaisen toimituksen puuttuva summa, suositukset sen täyttämiseen ja
 * pakettialennuksen arvio. Samat vakiot ja säännöt kuin palvelimella (api/_lib/*), lopullinen hinta lasketaan
 * aina kassalla palvelimella.
 */
import { ILMAINEN_TOIMITUS_RAJA, ILMAINEN_TOIMITUS_KPL, TOIMITUS, LISATUOTE_KATEGORIAT, toimitusmaksu } from "../../api/_lib/vakiot.js";
import { paketinHeikoinNettokate, alennettuSentit, toimitusmaksuKatteella, laskeTilauksenNettokate } from "../../api/_lib/kate.js";
import { sallitutMaksutavat } from "../../api/_lib/maksutavat.js";
import { MAKSUTAVAT, type Maksutapa } from "@/config/maksutavat";
import { valitseSuositukset as valitseJs, ostetaanYhdessa as ostetaanYhdessaJs, suoraLisays as suoraLisaysJs } from "../../api/_lib/suositukset.js";
import { onLahjakortti } from "../../api/_lib/lahjakortti.js";
import { rivinHinta } from "../../api/_lib/kokohinnat.js";
import PAKETIT from "../../api/_lib/paketit-data.js";
import { sovellaPaketit } from "../../api/_lib/paketit.js";
import { sovellaKorialennus, kalleinVariantti, KORIALENNUS_PROSENTTI, KORIALENNUS_MIN_KPL, TPAITAPARI_KAMPANJA, tpaitapariVoimassa, MAARAALENNUS } from "../../api/_lib/korialennus.js";
import type { CartItem, Product } from "@/types/product";
import { toimitustestiKorissa } from "./toimitustesti";
import { helsinginPaiva, luukunToimitus } from "../../api/_lib/joulukalenteri.js";

export { ILMAINEN_TOIMITUS_RAJA, ILMAINEN_TOIMITUS_KPL, TOIMITUS };

export interface Paketti {
  slug: string;
  nimi: string;
  /** Lyhyt kuvaus paketin kortissa ja sivulla (lahjapaketit 2.11.2026). */
  kuvaus?: string;
  teema: string;
  tuotteet: [string, string];
  alennus_prosentti: number;
  /** false: alennus pois käytöstä. */
  kaytossa?: boolean;
}
export const PAKETTIMAARITYKSET = PAKETIT as Paketti[];

type Rivi = Pick<CartItem, "product" | "quantity">;
type KoriRivi = Rivi & Pick<CartItem, "selectedSize" | "selectedColor">;

const pyorista = (x: number) => Math.round(x * 100) / 100;

/**
 * Korissa on joulukalenterin tämän päivän luukun hinta (CartItem.luukku, src/lib/joulukalenteri.ts). Silloin kassa ei anna
 * muita alennuksia, ja toimitus on pienin porras, jolla kate on 7 € kappaleelta (api/_lib/joulukalenteri.js).
 */
export const luukkuKorissaNyt = (items: Pick<CartItem, "product">[], nyt: number = Date.now()): boolean =>
  items.some((i) => { const l = (i as Partial<CartItem>).luukku; return !!l && l.pvm === helsinginPaiva(nyt); });

/** Paljonko korin summa nousee, jos luukun hinta ei ole käytössä (alennuskoodi korvaa sen): tavallinen hinta - luukun hinta. */
export function luukunPalautusSumma(items: Pick<CartItem, "product" | "quantity" | "selectedSize">[]): number {
  let lisa = 0;
  for (const i of items) {
    const l = (i as Partial<CartItem>).luukku;
    if (!l) continue;
    const tavallinen = { ...i.product, price: l.normaali, variants: { ...(i.product.variants || {}), size_prices: l.kokohinnat ?? undefined } };
    lisa += (Number(rivinHinta(tavallinen, i.selectedSize)) - i.product.price) * i.quantity;
  }
  return pyorista(Math.max(0, lisa));
}

/** Fyysisten tuotteiden summa (lahjakortit eivät kerrytä ilmaisen toimituksen rajaa). */
export function fyysinenSumma(items: Rivi[]): number {
  return pyorista(items.filter((i) => !onLahjakortti(i)).reduce((s, i) => s + i.product.price * i.quantity, 0));
}

export interface ToimitusTila {
  summa: number;
  puuttuu: number;
  ilmainen: boolean;
  toimitus: number;
  edistyminen: number;
  vainLahjakortteja: boolean;
  /** Toimitukseen laskettavat tuotteet (ei tarroja, ei lahjakortteja) ja montako puuttuu ilmaisesta toimituksesta. */
  kpl: number;
  puuttuuKpl: number;
  /** Ilmainen toimitus rajattu katevahdilla: toimitus on pienempi kuin tavallisesti mutta ei 0 € (kate.js toimitusmaksuKatteella). */
  rajattu: boolean;
  /**
   * Ilmaisen toimituksen hintatesti B (src/lib/toimitustesti.ts): toimitus sisältyy tuotteen hintaan. Summa euroina,
   * joka lisätään korin tuotteiden summaan (toimitus on silloin 0 €), ja tuote, jonka hintaan se sisältyy.
   */
  sisaltyy: number;
  sisaltyvaTuote: string | null;
}

/** Toimitukseen laskettavien tuotteiden määrä (sama sääntö kuin kassalla: tarrat ja lahjakortit eivät lasketa). */
export function toimitusKpl(items: Rivi[]): number {
  return items.filter((i) => !onLahjakortti(i) && !LISATUOTE_KATEGORIAT.includes(i.product.category)).reduce((s, i) => s + i.quantity, 0);
}

/**
 * Ilmainen toimitus rajasta tai kahdesta tuotteesta (api/_lib/vakiot.js toimitusmaksu). alennus = alennuskoodi
 * käytössä (kahden tuotteen sääntö ei yhdisty koodiin). Lahjapaketti saa ilmaisen toimituksen; t-paitaparin poikkeus
 * lasketaan kassalla.
 */
export function toimitusTila(items: (Rivi & Partial<Pick<CartItem, "selectedSize" | "selectedColor">>)[], { alennus = false }: { alennus?: boolean } = {}): ToimitusTila {
  const summa = fyysinenSumma(items);
  const kpl = toimitusKpl(items);
  const vainLahjakortteja = items.length > 0 && items.every((i) => onLahjakortti(i));
  // Sama katevahti kuin kassalla: korin variantti (väri|koko), muuten kallein variantti (pienin kate).
  const osat = items.filter((i) => !onLahjakortti(i)).map((i) => {
    const kartta = (i.product.variants?.variant_map || {}) as Record<string, number>;
    const suora = kartta[`${(i.selectedColor || "").trim()}|${(i.selectedSize || "").trim()}`];
    return { tuote: i.product, varianttiId: typeof suora === "number" ? suora : kalleinVariantti(i.product), maara: i.quantity, yksikkohinta: Number(rivinHinta(i.product, i.selectedSize)) };
  });
  const luukku = !alennus && summa > 0 && luukkuKorissaNyt(items);
  const luukunMaksu = luukku ? luukunToimitus({ osat, summa, toimitusKpl: kpl, kpl: osat.reduce((s, o) => s + o.maara, 0) }) : null;
  const maksu = luukunMaksu ? { maksu: luukunMaksu.maksu, tavallinen: luukunMaksu.tavallinen, rajattu: luukunMaksu.rajattu }
    : summa > 0 ? toimitusmaksuKatteella({ summa, kpl, alennus, osat }) : { maksu: 0, tavallinen: 0, rajattu: false };
  const ilmainen = vainLahjakortteja || (summa > 0 && maksu.maksu === 0);
  const rajattu = !ilmainen && maksu.rajattu;
  const puuttuuKpl = ilmainen || alennus || rajattu ? 0 : Math.max(0, ILMAINEN_TOIMITUS_KPL - kpl);
  const testi = toimitustestiKorissa(items, ilmainen || summa === 0 ? 0 : maksu.maksu, alennus || !!luukunMaksu);
  if (testi.kaytossa) {
    return { summa, puuttuu: 0, ilmainen: true, toimitus: 0, edistyminen: 100, vainLahjakortteja, kpl, puuttuuKpl: 0, rajattu: false, sisaltyy: testi.lisa, sisaltyvaTuote: testi.rivi?.product.id ?? null };
  }
  return {
    sisaltyy: 0,
    sisaltyvaTuote: null,
    summa,
    puuttuu: ilmainen || rajattu ? 0 : pyorista(ILMAINEN_TOIMITUS_RAJA - summa),
    ilmainen,
    toimitus: ilmainen || summa === 0 ? 0 : maksu.maksu,
    edistyminen: ilmainen || rajattu ? 100 : alennus ? Math.min(100, (summa / ILMAINEN_TOIMITUS_RAJA) * 100) : Math.min(100, (kpl / ILMAINEN_TOIMITUS_KPL) * 100),
    vainLahjakortteja,
    kpl,
    puuttuuKpl,
    rajattu,
  };
}

/** Katevahdin viesti korissa (toimitusmaksu ja tavallinen maksu euroina, esim. src/test/toimituskate.test.ts). */
export const toimitusRajattuViesti = (maksu: number): string =>
  maksu >= TOIMITUS
    ? `Ilmainen toimitus ei koske tätä tuoteyhdistelmää. Toimitus ${TOIMITUS.toFixed(2).replace(".", ",")} €.`
    : `Tälle tuoteyhdistelmälle toimitus on ${maksu.toFixed(2).replace(".", ",")} € (tavallisesti ${TOIMITUS.toFixed(2).replace(".", ",")} €).`;

/** Korin viesti: "Vielä 1 tuote ilmaiseen toimitukseen" tai "Vielä 12,10 € ilmaiseen toimitukseen" (tyhjä, kun ilmainen). */
export function ilmaisenToimituksenViesti(tila: ToimitusTila): string {
  if (tila.ilmainen || tila.vainLahjakortteja || tila.summa === 0) return "";
  if (tila.rajattu) return toimitusRajattuViesti(tila.toimitus);
  if (tila.puuttuuKpl > 0) return `Vielä ${tila.puuttuuKpl} ${tila.puuttuuKpl === 1 ? "tuote" : "tuotetta"} ilmaiseen toimitukseen`;
  return `Vielä ${tila.puuttuu.toFixed(2).replace(".", ",")} € ilmaiseen toimitukseen`;
}

/** Kassan kehotus: "Lisää 1 tuote, niin toimitus on ilmainen" (tyhjä, kun toimitus on jo ilmainen tai rajattu). */
export function kassanToimitusKehotus(tila: ToimitusTila): string {
  if (tila.ilmainen || tila.vainLahjakortteja || tila.summa === 0 || tila.rajattu) return "";
  if (tila.puuttuuKpl > 0) return `Lisää ${tila.puuttuuKpl} ${tila.puuttuuKpl === 1 ? "tuote" : "tuotetta"}, niin toimitus on ilmainen`;
  return `Lisää tuotteita ${tila.puuttuu.toFixed(2).replace(".", ",")} € edestä, niin toimitus on ilmainen`;
}

export interface Suositus {
  product: Product;
  suoraan: { size?: string; color?: string } | null;
  samaTeema: boolean;
}

/** Variantti, jonka voi lisätä koriin ilman valintaa (vain yksi koko/väri-yhdistelmä). Muuten null. */
export const suoraLisays = (product: Product): { size?: string; color?: string } | null => suoraLisaysJs(product);

/**
 * 3-4 suositusta, jotka täyttävät ilmaisen toimituksen puuttuvan summan (logiikka api/_lib/suositukset.js, sama kuin
 * /api/products?suositukset=<slug>).
 */
export const valitseSuositukset = (items: Rivi[], tuotteet: Product[], maara = 4): Suositus[] => valitseJs(items, tuotteet, maara);

/** Tuotesivun "Usein ostetaan yhdessä": saman teeman pari ensin, sitten ilmaisen toimituksen täyttävät. */
export const ostetaanYhdessa = (tuote: Product, tuotteet: Product[], maara = 4): Suositus[] => ostetaanYhdessaJs(tuote, tuotteet, maara);

/**
 * Paketin tuotteet ja hinnat (perushinnat, 3XL ja isommat koot maksavat enemmän). Alennus luvataan vain, jos jokainen
 * koko- ja väriyhdistelmä täyttää palvelimen katesäännön (nettokate ilmaisella toimituksella vähintään 12 €,
 * api/_lib/kate.js paketinHeikoinNettokate). Pakettihinta lasketaan riveittäin sentteinä kuten kassa.
 * ilmainenToimitus: paketissa on kaksi tuotetta, joten toimitus on ilmainen (vakiot.js toimitusmaksu).
 */
export function paketinTiedot(paketti: Paketti, tuotteet: Product[]) {
  const bySlug = new Map(tuotteet.map((p) => [p.slug, p]));
  const osat = paketti.tuotteet.map((s) => bySlug.get(s)).filter(Boolean) as Product[];
  if (osat.length !== paketti.tuotteet.length) return null;
  const yhteensa = pyorista(osat.reduce((s, p) => s + p.price, 0));
  const alennusVoimassa = paketti.kaytossa !== false && paketinHeikoinNettokate(osat, paketti.alennus_prosentti).sallittu === true;
  const pakettihinta = alennusVoimassa
    ? osat.reduce((s, p) => s + alennettuSentit(p.price, paketti.alennus_prosentti), 0) / 100
    : yhteensa;
  return {
    paketti,
    tuotteet: osat,
    yhteensa,
    alennusVoimassa,
    pakettihinta,
    saasto: pyorista(yhteensa - pakettihinta),
    ilmainenToimitus: toimitusmaksu({ summa: yhteensa, kpl: osat.length }) === 0,
  };
}

/**
 * Arvio korin pakettialennuksesta (sama ehto kuin kassalla: molemmat tuotteet korissa, ei alennuskoodia, nettokate
 * vähintään 12 € kaikilla yhdistelmillä). Palvelin laskee lopullisen alennuksen valitulla variantilla.
 */
export function arvioiPakettialennus(items: Rivi[], tuotteet: Product[], alennuskoodi = false, paketit: Paketti[] = PAKETTIMAARITYKSET): number {
  if (alennuskoodi || luukkuKorissaNyt(items)) return 0;
  const kpl = new Map<string, number>();
  for (const i of items) if (!onLahjakortti(i)) kpl.set(i.product.slug, (kpl.get(i.product.slug) || 0) + i.quantity);
  let alennus = 0;
  for (const paketti of paketit) {
    const [a, b] = paketti.tuotteet;
    const parit = Math.min(kpl.get(a) || 0, kpl.get(b) || 0);
    if (parit <= 0) continue;
    const t = paketinTiedot(paketti, tuotteet);
    if (!t?.alennusVoimassa) continue;
    alennus += parit * t.tuotteet.reduce((s, p) => s + (Math.round(p.price * 100) - Math.round(p.price * 100 * (1 - paketti.alennus_prosentti / 100))), 0);
    kpl.set(a, (kpl.get(a) || 0) - parit);
    kpl.set(b, (kpl.get(b) || 0) - parit);
  }
  return alennus / 100;
}

export { KORIALENNUS_PROSENTTI, KORIALENNUS_MIN_KPL };

export interface KorialennusTila {
  /** Fyysisiä tuotteita korissa (kpl). */
  kpl: number;
  /** Montako tuotetta puuttuu alennuksesta (0, kun ehto täyttyy). */
  puuttuu: number;
  prosentti: number;
  /** Arvioitu alennus euroina (0, jos ei voimassa). */
  alennus: number;
  /** true: alennus on mukana arviossa. */
  voimassa: boolean;
  /** Voimassa olevan alennuksen tyyppi: "prosentti" (kahden tuotteen -X %) tai "tpaitapari" (kampanja). */
  tyyppi?: "prosentti" | "tpaitapari" | "maara";
  /** Määräalennukseen kelpaavat t-paidat korissa (kaikki t-paidat 29.10.2026 alkaen). */
  maaraTpaitoja?: number;
  /**
   * Seuraava määräalennuksen porras, joka kassalla toteutuisi (7 €:n katesääntö kappaletta kohden, 4.11.2026): lisättävät
   * t-paidat ja prosentti, kun korin halvinta t-paitaa lisätään. null, jos porrasta ei voi luvata (esim. 10 meemipaitaa).
   */
  seuraavaPorras?: { lisaa: number; prosentti: number } | null;
  /** T-paitaparikampanja voimassa: korissa on näin monta kampanjan t-paitaa (vihjettä "lisää toinen t-paita" varten). */
  kampanjaTpaitoja?: number;
  /** Miksi alennusta ei ole: null, "kpl", "pois", "koodi", "ei_rivia" (kaikki paketissa), "kulu", "kate" (katevahti), "joulukalenteri". */
  syy: string | null;
}

/**
 * Kahden tuotteen alennuksen arvio korille: sama laskenta kuin kassalla (api/_lib/korialennus.js, pakettialennus
 * ensin). Rivin variantti valitun koon ja värin mukaan, muuten kallein variantti (varovainen arvio). Palvelin laskee
 * lopullisen alennuksen.
 */
/** Määräalennukseen kelpaavat t-paidat (api/_lib/vakiot.js MAARAALENNUS). */
function maaranTpaitat(fyysiset: KoriRivi[]): number {
  if (!MAARAALENNUS.kaytossa) return 0;
  return fyysiset
    .filter((i) => i.product.category === MAARAALENNUS.kategoria)
    .reduce((s, i) => s + i.quantity, 0);
}

/** Kampanjan t-paitojen määrä korissa, kun t-paitaparikampanja on voimassa; muuten 0. */
function kampanjanTpaitat(fyysiset: KoriRivi[]): number {
  if (!tpaitapariVoimassa()) return 0;
  return fyysiset
    .filter((i) => i.product.category === TPAITAPARI_KAMPANJA.kategoria && Math.abs(i.product.price - TPAITAPARI_KAMPANJA.kappalehinta) < 0.005)
    .reduce((s, i) => s + i.quantity, 0);
}

export function korialennusTila(items: KoriRivi[], tuotteet: Product[], alennuskoodi = false, paketit: Paketti[] = PAKETTIMAARITYKSET): KorialennusTila {
  const fyysiset = items.filter((i) => !onLahjakortti(i));
  const kpl = fyysiset.reduce((s, i) => s + i.quantity, 0);
  const pohja = { kpl, puuttuu: Math.max(0, KORIALENNUS_MIN_KPL - kpl), prosentti: KORIALENNUS_PROSENTTI, alennus: 0, voimassa: false };
  if (!(KORIALENNUS_PROSENTTI > 0)) return { ...pohja, syy: "pois" };
  if (alennuskoodi) return { ...pohja, syy: "koodi" };
  if (luukkuKorissaNyt(items)) return { ...pohja, syy: "joulukalenteri" };
  if (kpl < KORIALENNUS_MIN_KPL) return { ...pohja, syy: "kpl", kampanjaTpaitoja: kampanjanTpaitat(fyysiset) };
  const bySlug = new Map<string, Product>(tuotteet.map((p) => [p.slug, p]));
  for (const i of fyysiset) if (!bySlug.has(i.product.slug)) bySlug.set(i.product.slug, i.product);
  const rivit = fyysiset.map((i) => {
    const p = bySlug.get(i.product.slug) as Product;
    const kartta = (p.variants?.variant_map || {}) as Record<string, number>;
    const suora = kartta[`${(i.selectedColor || "").trim()}|${(i.selectedSize || "").trim()}`];
    return {
      slug: p.slug, quantity: i.quantity, unit_cents: Math.round(p.price * 100),
      variant_id: typeof suora === "number" ? suora : kalleinVariantti(p),
    };
  });
  const paketoitu = sovellaPaketit(rivit, bySlug, paketit).rivit;
  const k = sovellaKorialennus(paketoitu, bySlug, toimitusTila(items).toimitus);
  const maaraTpaitoja = maaranTpaitat(fyysiset);
  const nykyinen = k.tyyppi === "maara" ? k.prosentti : 0;
  return { ...pohja, alennus: k.alennus, voimassa: k.alennus > 0, syy: k.syy, tyyppi: k.tyyppi, prosentti: k.tyyppi === "tpaitapari" ? 0 : k.tyyppi === "maara" ? k.prosentti : pohja.prosentti, kampanjaTpaitoja: kampanjanTpaitat(fyysiset), maaraTpaitoja, seuraavaPorras: seuraavaMaaraPorras(rivit, bySlug, paketit, maaraTpaitoja, nykyinen) };
}

/**
 * Seuraava määräalennuksen porras, joka kassalla toteutuisi: korin halvinta t-paitariviä lisätään portaan minimiin asti ja
 * lasketaan kassan säännöllä (api/_lib/korialennus.js, 7 €:n katesääntö kappaletta kohden). Ilmainen toimitus, koska
 * korissa on silloin vähintään kaksi tuotetta.
 */
function seuraavaMaaraPorras(rivit: { slug: string; quantity: number; unit_cents: number; variant_id: number | null }[], bySlug: Map<string, Product>, paketit: Paketti[], tpaitoja: number, nykyinen: number): { lisaa: number; prosentti: number } | null {
  if (!MAARAALENNUS.kaytossa || tpaitoja === 0) return null;
  const seuraava = [...MAARAALENNUS.portaat].sort((a, b) => a.min - b.min).find((p) => tpaitoja < p.min);
  if (!seuraava) return null;
  const tpaitaRivit = rivit.filter((r) => bySlug.get(r.slug)?.category === MAARAALENNUS.kategoria);
  if (!tpaitaRivit.length) return null;
  const halvin = tpaitaRivit.reduce((a, b) => (b.unit_cents < a.unit_cents ? b : a));
  const lisaa = seuraava.min - tpaitoja;
  const lisatty = rivit.map((r) => (r === halvin ? { ...r, quantity: r.quantity + lisaa } : r));
  const k = sovellaKorialennus(sovellaPaketit(lisatty, bySlug, paketit).rivit, bySlug, 0);
  return k.tyyppi === "maara" && k.prosentti > nykyinen ? { lisaa, prosentti: k.prosentti } : null;
}

/**
 * Korin maksutapakuvakkeet (3.11.2026): samat maksutavat kuin kassa tarjoaa (api/_lib/maksutavat.js: kortti ja
 * MobilePay aina, Klarna kun kate on vähintään 7 € Klarnan kululla). Arvio ilman alennuksia; kassa laskee lopullisen. Pelkät lahjakortit: kaikki maksutavat.
 */
export function korinMaksutavat(items: (Rivi & Partial<Pick<CartItem, "selectedSize" | "selectedColor">>)[]): readonly Maksutapa[] {
  const fyysiset = items.filter((i) => !onLahjakortti(i));
  if (fyysiset.length === 0) return MAKSUTAVAT;
  const osat = fyysiset.map((i) => {
    const kartta = (i.product.variants?.variant_map || {}) as Record<string, number>;
    const suora = kartta[`${(i.selectedColor || "").trim()}|${(i.selectedSize || "").trim()}`];
    return { tuote: i.product, varianttiId: typeof suora === "number" ? suora : kalleinVariantti(i.product), maara: i.quantity, yksikkohinta: Number(rivinHinta(i.product, i.selectedSize)) };
  });
  const toimitus = toimitusTila(items).toimitus;
  const s = sallitutMaksutavat((kulu: { prosentti: number; kiintea: number }) => {
    const k = laskeTilauksenNettokate(osat, toimitus, { stripeProsentti: kulu.prosentti, stripeKiintea: kulu.kiintea });
    return k.tunnettu ? k.nettokate : Infinity;
  });
  return MAKSUTAVAT.filter((t) => (t === "mobilepay" || t === "klarna" ? s.tavat.includes(t) : true));
}

