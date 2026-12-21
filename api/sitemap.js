import { kaikkiTuotteet } from "./_lib/tuotteet.js";
import { onPiilotettuTuote } from "./_lib/piilotetut.js";
import { OHJATUT_TUOTESLUGIT } from "./_lib/ohjatut-tuotteet.js";
import { KOKONAAN_EI_SAATAVILLA } from "./_lib/printify-saatavuus.js";
import { onKaksoiskappaleTaiTestikopio } from "./_lib/kaksoiskappaleet.js";
import { onEuReititetty } from "./_lib/eu-reititys.js";
/**
 * Dynamic sitemap.xml — fetches ALL products from Supabase and emits a
 * complete sitemap including products, categories, gift-landing pages,
 * blog posts and static pages. Runs on Vercel's Node runtime.
 *
 * Wired in vercel.json:  /sitemap.xml -> /api/sitemap
 */

const SITE = "https://huumorikauppa.fi";
const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || "https://exhzrrbvipqwhjhjgnxs.supabase.co";
const SUPABASE_KEY =
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  "";

const STATIC_PAGES = [
  { loc: "/", changefreq: "daily", priority: "1.0" },
  { loc: "/kaikki-tuotteet", changefreq: "daily", priority: "0.9" },
  { loc: "/blogi", changefreq: "weekly", priority: "0.8" },
  { loc: "/usein-kysytyt-kysymykset", changefreq: "monthly", priority: "0.5" },
  { loc: "/toimitusehdot", changefreq: "monthly", priority: "0.3" },
  { loc: "/palautusehdot", changefreq: "monthly", priority: "0.3" },
  { loc: "/tietosuojakaytanto", changefreq: "monthly", priority: "0.3" },
  { loc: "/yhteystiedot", changefreq: "monthly", priority: "0.5" },
  { loc: "/polttari-lahjat", changefreq: "weekly", priority: "0.7" },
  { loc: "/aitienpaiva", changefreq: "weekly", priority: "0.7" },
  { loc: "/joulun-viimeiset-tilauspaivat", changefreq: "weekly", priority: "0.8" },
  // Joulukalenteri 1.-24.12.2026 (api/_lib/joulukalenteri.js): sivu indeksoitavissa jo ennen joulukuuta, ei tulevia luukkuja.
  { loc: "/joulukalenteri", changefreq: "daily", priority: "0.7" },
  { loc: "/ryhmatilaukset", changefreq: "monthly", priority: "0.7" },
  { loc: "/abipaidat", changefreq: "weekly", priority: "0.8" },
  // Abipaitojen kaupunkisivut 3.11.2026 (src/data/abikaupungit/polut.ts, sama järjestys; src/test/abikaupungit.test.ts).
  { loc: "/abipaidat/helsinki", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/espoo", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/tampere", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/vantaa", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/oulu", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/turku", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/jyvaskyla", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/kuopio", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/lahti", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/pori", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/joensuu", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/lappeenranta", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/hameenlinna", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/vaasa", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/seinajoki", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/rovaniemi", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/mikkeli", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/kotka", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/salo", changefreq: "weekly", priority: "0.7" },
  { loc: "/abipaidat/porvoo", changefreq: "weekly", priority: "0.7" },
  { loc: "/polttarit", changefreq: "monthly", priority: "0.7" },
  { loc: "/joukkueet", changefreq: "monthly", priority: "0.7" },
  { loc: "/yhdistykset", changefreq: "monthly", priority: "0.7" },
  { loc: "/yritykset", changefreq: "weekly", priority: "0.8" },
  // Pikkujoulupaketit yrityksille (4.11.2026, api/_lib/pikkujoulut.js).
  { loc: "/pikkujoulut-yritykset", changefreq: "weekly", priority: "0.8" },
  // Alakohtaiset yrityssivut (2.11.2026, src/data/yritysAlat.ts; src/data/yritysAlat.test.ts tarkistaa listan).
  { loc: "/yritykset/rakennus", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/insinoorit", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/vpk", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/terveys", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/kauneus", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/it", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/mainos", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/tapahtumat", changefreq: "weekly", priority: "0.7" },
  { loc: "/yritykset/urheiluseurat", changefreq: "weekly", priority: "0.7" },
  { loc: "/personoitu-paita", changefreq: "weekly", priority: "0.8" },
  { loc: "/personoidut", changefreq: "weekly", priority: "0.8" },
  { loc: "/kumppanit", changefreq: "monthly", priority: "0.5" },
  { loc: "/media", changefreq: "monthly", priority: "0.4" },
  { loc: "/lahjaopas-media", changefreq: "weekly", priority: "0.5" },
  { loc: "/lahjakortti", changefreq: "monthly", priority: "0.7" },
  { loc: "/paketit", changefreq: "weekly", priority: "0.7" },
  // Yksittäiset paketit eivät ole sivukartassa (29.10.2026): ilman alennusta ne toistavat tuotesivut, noindex.
];

/**
 * Laskeutumissivut. Pidä samana kuin src/data/landingRoutes.ts:n LANDING_PATHS
 * (src/seo/sitemap.test.ts tarkistaa).
 */
export const LANDING_PATHS = [
  "/joululahjat",
  "/lahjat/joululahjaksi-miehelle",
  "/lahjat/joululahjaksi-naiselle",
  "/joululahja-miehelle-jolla-on-kaikki",
  "/joululahja-isalle",
  "/joululahja-aidille",
  "/joululahja-vaimolle",
  "/joululahja-kaverille",
  "/joululahja-tyokaverille",
  "/lahjat/pomolle",
  "/joululahja-mummolle",
  "/joululahja-papalle",
  "/joululahja-elakelaiselle",
  "/joululahja-teinille",
  "/lahjat/alle-30-euroa",
  "/joululahja-alle-50-euroa",
  "/lahjat/pikkujouluihin",
  "/salainen-joulupukki-lahja",
  "/black-friday",
  "/meemipaidat",
  "/suosituimmat",
  "/suomalainen-huumori-paidat",
  "/tonnin-seteli-paita",
  "/setamiespaidat",
  "/lahjat/30-vuotiaalle-miehelle",
  "/lahjat/40-vuotiaalle-miehelle",
  "/lahjat/50-vuotiaalle-miehelle",
  "/lahjat/60-vuotiaalle-miehelle",
  "/lahjat/70-vuotiaalle",
  "/lahjat/50-vuotiaalle-naiselle",
  "/lahjat/60-vuotiaalle-naiselle",
  "/elakelahjat",
  "/lahjat/isoisalle",
  "/lahjat/isoaidille",
  "/lahjat/siskolle",
  "/lahjat/veljelle",
  "/lahjat/puolisolle",
  "/lahjat/vauvalle",
  "/lahja-kaverille",
  "/lahjat/tyokaverille",
  "/isanpaivalahja",
  "/hauska-isanpaivalahja",
  "/hauskat-lahjat-miehelle",
  "/hauskat-lahjat-naiselle",
  "/syntymapaivalahjat",
  "/lahjat/harrastajalle",
  "/lahjat/remontoijalle",
  "/lahjat/kalastajalle",
  "/lahjat/metsastajalle",
  "/lahjat/autoilijalle",
  "/lahjat/golfaajalle",
  "/lahjat/mokkeilijalle",
  "/lahjat/maanviljelijalle",
  "/lahjat/it-ihmiselle",
  "/ammattipaidat",
  "/olut",
  "/sauna",
  "/ammatit",
  "/joulu",
  "/joululahja-anopille",
  "/laksiaislahja",
  "/joululahja-opettajalle",
  "/hauska-joululahja",
  "/pikkujoululahja-alle-30-euroa",
  "/40-vuotislahja",
  "/50-vuotislahja",
  "/60-vuotislahja",
  // Ammatti- ja harrastussivut 2.11.2026 (src/data/ammattisivut/polut.ts, sama järjestys)
  "/paidat/opettaja",
  "/paidat/insinoori",
  "/paidat/laakari",
  "/paidat/sairaanhoitaja",
  "/paidat/poliisi",
  "/paidat/kampaaja",
  "/paidat/palomies",
  "/paidat/lahihoitaja",
  "/paidat/metsuri",
  "/paidat/fysioterapeutti",
  "/paidat/ensihoitaja",
  "/paidat/sahkomies",
  "/paidat/kokki",
  "/paidat/hammaslaakari",
  "/paidat/yrittaja",
  "/paidat/siivooja",
  "/paidat/katilo",
  "/paidat/lentaja",
  "/paidat/putkimies",
  "/paidat/rekkakuski",
  "/paidat/elainlaakari",
  "/paidat/mekaanikko",
  "/paidat/arkkitehti",
  "/paidat/juristi",
  "/paidat/kissaihminen",
  "/paidat/koiraihminen",
  "/paidat/kahvinjuoja",
  "/paidat/kuntosali",
  "/paidat/padel",
  "/paidat/jalkapallo",
  "/paidat/jaakiekko",
  "/paidat/hiihtaja",
  "/paidat/salibandy",
  "/paidat/muusikko",
  "/paidat/pyorailija",
  "/paidat/juoksija",
  "/paidat/puutarhuri",
  "/paidat/hevosihminen",
  "/paidat/retkeilija",
  "/paidat/pelaaja",
];

/**
 * Muut /lahjat/-sivut (src/data/situationGifts.ts). 28.10.2026 (canonical-korjaus) jokainen tilannesivu on joko
 * laskeutumissivu (LANDING_PATHS) tai 301-ohjaus (vercel.json), joten erillisiä tilannesivuja ei ole.
 */
const SITUATION_GIFT_SLUGS = [];

/** Kaupunkisivut, joilla on omat kaupunkituotteet (src/data/municipalities.ts, ASCII-slugit). */
const CITY_SLUGS = [
  "helsinki", "espoo", "tampere", "vantaa", "oulu", "turku", "jyvaskyla", "lahti", "kuopio", "joensuu",
  "rovaniemi", "vaasa", "seinajoki", "pori", "hameenlinna", "mikkeli", "kokkola", "lappeenranta", "imatra",
  "kotka", "kouvola", "porvoo", "salo", "savonlinna", "hyvinkaa", "jarvenpaa", "kerava", "rauma", "kajaani",
  "lohja", "tornio", "kemi", "nokia", "riihimaki", "raisio", "kaarina", "naantali", "ylojarvi", "kangasala",
  "iisalmi", "varkaus", "heinola", "lempaala", "pirkkala", "forssa", "lieksa", "valkeakoski", "akaa",
  "orimattila", "harjavalta", "nummela",
];

// Kategoriat, joilla on oma sivu. Mukit on piilotettu ja kategoriat, joissa on alle 8 tuotetta, ohjautuvat 301:llä
// muualle (src/lib/hiddenCategories.ts YHDISTETYT_KATEGORIAT, 28.10.2026).
const CATEGORIES = ["t-paidat", "hupparit"];

const BLOG_SLUGS = [
  // Kevätkausi 2027, toinen erä (2026-12-22, src/data/blogKevat2027b.ts)
  "laksiaislahja-tyokaverille",
  "30v-lahja-naiselle-ja-miehelle",
  "40v-lahja-naiselle-ja-miehelle",
  "elakelahja-tyontekijalle",
  "abipaidat-penkkareihin-2027",
  // Kevätkausi 2027 (21.12.2026, src/data/blogKevat2027.ts)
  "elakelahja-tyokaverille",
  "mita-lahjaksi-60-vuotiaalle-miehelle-jolla-on-jo-kaikkea",
  "lahja-tyttoystavalle-tai-poikaystavalle",
  // Lahjahaut 2.11.2026
  "35-hauskaa-joululahjaa-miehelle-2026",
  "pikkujoululahja-alle-30-euroa-25-ideaa",
  "hauskat-lahjat-isalle-jolla-on-jo-kaikki",
  "lahjaideat-elakelaiselle",
  "saunojan-lahjaopas",
  "mita-ostaa-tyokaverille-pikkujouluihin",
  // 28.10.2026: joulun ja pikkujoulun hakuoppaat (src/data/blogJouluHaut2026.ts).
  "hauska-joulupaita",
  "pikkujouluasu-2026",
  "pikkujoulu-teema-ideat",
  "pikkujouluohjelma-tyopaikalle",
  "pikkujoululahja-miehelle",
  "joululahja-tyttoystavalle",
  "joululahja-vanhemmille",
  "hauska-joululahja-ystavalle",
  "joululahja-tyontekijoille",
  "joululahja-opiskelijalle",
  // 1.11.2026: yritysten hakuoppaat (src/data/blogYritysHaut2026.ts).
  "yrityksen-joululahja-tyontekijoille",
  "pikkujoulupaidat-tiimille",
  "tiimipaidat-omalla-logolla",
  "joululahja-asiakkaille-yritys",
  "hauska-tiimipaita",
  // 28.10.2026: isänpäivän ja joulun sesonkioppaat (src/data/blogSesonki2026.ts).
  "isanpaivalahja-isoisalle",
  "lahja-ensimmaiseksi-isanpaivaksi",
  "pikkujoulujen-lahjapeli",
  "pikkujoulupaidat-porukalle",
  "joululahja-poikaystavalle",
  "joululahja-anopille-ja-appiukolle",
  "joululahja-siskolle",
  // 27.10.2026: puuttuneet artikkelit (testi src/test/sitemap-blogi.test.ts vertaa blogidataan).
  "hauska-lahja-helsinkilaiselle",
  "hauska-lahja-juhannukseen-2026",
  "hauska-lahja-kaverille",
  "hauska-lahja-mokkilaiselle",
  "hauska-lahja-pomolle",
  "hauska-lahja-tamperelaiselle",
  "hauskat-lahjat-alle-30-euroa",
  "hauskat-lahjat-kissaihmiselle",
  "hauskat-lahjat-koiraihmiselle",
  "hauskat-lahjat-teinipojalle-ja-tytolle",
  "hauskat-laukut-kangaskassit",
  "hauskat-pikkujoululahjat-tyokavereille",
  "hauskat-valmistujaislahjat-2026",
  "hauskimmat-elakelahjat-selviytymisopas",
  "kaupunkipaita-idea-kotiseudulle",
  "kaupunkituotteet-hauska-lahja-kotiseutuylpealle",
  // 26.10.2026: joulun lisäoppaat (src/data/blogJoulu2026Lisa.ts).
  "hauska-joululahja-naiselle",
  "joululahja-aidille-hauskat-ideat",
  "joululahja-papalle-ja-ukille",
  "joululahja-elakelaiselle",
  "joululahja-kaverille-alle-30-euroa",
  "joululahja-veljelle",
  "hauskat-joululahjaideat-miehelle-2026",
  "pikkujoululahja-alle-20-euroa",
  "lahja-miehelle-jolla-on-kaikki",
  "elakelahja-joka-naurattaa",
  "mita-ostaa-tyokaverille-jouluksi",
  "joululahja-isalle-hauskat-ideat",
  "salaisen-joulupukin-lahja-10-20-30-euroa",
  "hauska-lahja-teinille-jouluksi",
  "lahja-kalastajalle-metsastajalle-mokkeilijalle",
  "joululahjan-viimeiset-tilauspaivat-2026",
  "20-hauskinta-t-paitaa-2026",
  "hauskat-lahjat-miehelle-naiselle-syntymapaivaLahjat",
  "hauskat-mukit-toimistoon-ja-lahjaksi",
  "parhaat-polttaripaidat-ja-polttarilahjat-2026",
  "parhaat-joululahjat-ja-pikkujoululahjat-2026",
  "parhaat-hauskat-lahjat-miehelle",
  "hauskat-lahjat-naiselle-opas",
  "mita-antaa-50-vuotiaalle-jolla-on-jo-kaikkea",
  "hauskat-isanpaivalahjat-opas",
  "hauska-aitienpaivalahja-opas",
  "hauskat-elakelahjat-opas",
  "parhaat-hauskat-tarrat-lappariin",
  "hauska-vauvalahja-parhaat-bodyt",
  "parhaat-meemituotteet-2025",
  "hauskat-seinataulut-sisusta-huumorilla",
  "miksi-hauska-paita-paras-lahja",
  "lahja-miehelle-30v-40v-50v-60v",
  "lahja-naiselle-30v-40v-50v-60v",
  "hauskat-syntymapaivaLahjat-opas",
  "lahja-henkilolle-jolla-on-jo-kaikkea",
  "hauskat-lahjat-tyokavereille-opas",
  "hauska-lahja-kalastajalle",
  "hauska-lahja-alle-20-euroa",
  "hauska-lahja-saunojalle",
  "hauska-lahja-nortille-ja-gamerille",
  "hauskat-valmistujaislahjat",
  "hauskat-pipot-suomi",
  "hauskat-peitot-lahjaksi",
  "hauska-lahja-opettajalle",
  "hauska-lahja-urheilijalle",
  "hauskat-hupparit-lahjaksi",
  "hauskat-pikkulahjat-alle-30-euroa",
  "lahja-tuoreille-vanhemmille",
];

function escapeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toW3CDate(date) {
  if (!date) return new Date().toISOString().split("T")[0];
  return new Date(date).toISOString().split("T")[0];
}

async function fetchAllProducts() {
  // Oma tausta (21.10.2026): tuotteet omasta lähteestä (tietokanta tai tilannekuva). Sama rajaus kuin kaupassa ja
  // mainissa: ei luonnoksia, ei piilotettuja (mukit, myös väärässä kategoriassa), ei ohjattuja kaksoiskappaleita.
  const rivit = (await kaikkiTuotteet()).filter((p) => p.is_active !== false && !onPiilotettuTuote(p) && !OHJATUT_TUOTESLUGIT.has(p.slug) && !KOKONAAN_EI_SAATAVILLA.has(p.slug) && !onKaksoiskappaleTaiTestikopio(p.slug) && !onEuReititetty(p));
  return rivit
    .map((p) => ({ slug: p.slug, updated_at: p.updated_at }))
    .sort((x, y) => String(y.updated_at || "").localeCompare(String(x.updated_at || "")));
}

export default async function handler(req, res) {
  try {
    const products = await fetchAllProducts();
    const today = new Date().toISOString().split("T")[0];

    const staticUrls = STATIC_PAGES.map(
      (p) => `  <url>
    <loc>${escapeXml(SITE + p.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
    );

    const categoryUrls = CATEGORIES.map(
      (cat) => `  <url>
    <loc>${escapeXml(SITE + "/kategoria/" + cat)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>`
    );

    const productUrls = products.map(
      (p) => `  <url>
    <loc>${escapeXml(SITE + "/tuote/" + p.slug)}</loc>
    <lastmod>${toW3CDate(p.updated_at)}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>`
    );

    const blogUrls = BLOG_SLUGS.map(
      (slug) => `  <url>
    <loc>${escapeXml(SITE + "/blogi/" + slug)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`
    );

    const landingUrls = LANDING_PATHS.map(
      (loc) => `  <url>
    <loc>${escapeXml(SITE + loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
    );

    const cityUrls = CITY_SLUGS.map(
      (slug) => `  <url>
    <loc>${escapeXml(SITE + "/kaupunki/" + slug)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`
    );

    const situationUrls = SITUATION_GIFT_SLUGS.map(
      (slug) => `  <url>
    <loc>${escapeXml(SITE + "/lahjat/" + slug)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`
    );

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...staticUrls, ...landingUrls, ...categoryUrls, ...situationUrls, ...cityUrls, ...productUrls, ...blogUrls].join("\n")}
</urlset>`;

    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=3600, max-age=3600, stale-while-revalidate=86400");
    res.status(200).send(xml);
  } catch (err) {
    res.status(500).send(`Sitemap error: ${err && err.message ? err.message : "unknown"}`);
  }
}