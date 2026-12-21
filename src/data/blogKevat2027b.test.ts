import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { blogPosts } from "./blog";
import { kevatOppaat2027b, KEVAT2027B_HAKUSANAT, KEVAT2027B_TEEMAT, KEVAT2027B_VASTAUKSET } from "./blogKevat2027b";
import { BLOG_VASTAUKSET } from "./blogVastaukset";
import { RYHMA_HINTALAUSE } from "./ryhmapaidat";
import { ABIKAUPUNKI_SLUGIT } from "./abikaupungit/polut";
import { BLOG_PRODUCT_THEMES } from "./blogProducts";
import { LANDING_REDIRECTS } from "./landingRoutes";
import { buildBlogPostJsonLd } from "@/lib/blogJsonLd";
import { TOIMITUSMAKSU_TEKSTI } from "@/config/toimitus";
import type { BlogPost } from "@/types/blog";

const DASHES = /[–—]/;
const HEDGES = /(?<!\p{L})(saattaa|saattavat|ehkä|todennäköisesti|pyrimme)(?!\p{L})/iu;
const sanat = (md: string) => md.replace(/\]\([^)]*\)/g, "]").replace(/[#*[\]]/g, " ").split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
const linkit = (p: BlogPost) => [...p.content.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]);
const teksti = (p: BlogPost) => [p.title, p.metaTitle, p.metaDescription, p.excerpt, p.content, ...p.tags, ...(p.faq ?? []).flatMap((f) => [f.q, f.a])].join("\n");
const sitemap = fs.readFileSync(path.resolve(__dirname, "../../api/sitemap.js"), "utf8");
// Tuotantokatalogi (scripts/katalogi.mjs): vain aktiiviset tuotteet kelpaavat linkeiksi.
const katalogi = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../data/products-snapshot.json"), "utf8"));
const rivit: { slug: string; is_active?: boolean }[] = Array.isArray(katalogi) ? katalogi : katalogi.products ?? katalogi.tuotteet;
const tuotteet = new Set(rivit.filter((r) => r.is_active !== false).map((r) => r.slug));

// Abipaitojen artikkelissa ei ole tuotelinkkejä vaan ryhmätilaus (/abipaidat) ja kaupunkisivut; euromäärät tulevat
// ryhmätilauksen hintalauseesta (src/data/ryhmapaidat.ts).
const ABI = "abipaidat-penkkareihin-2027";

describe("blogi: kevätkausi 2027, toinen erä (22.12.2026)", () => {
  it("5 artikkelia blogPosts-listassa, hakusana ensimmäisenä tagina, teema olemassa, sivukartassa, suora vastaus", () => {
    expect(kevatOppaat2027b).toHaveLength(5);
    expect(Object.keys(KEVAT2027B_HAKUSANAT).sort()).toEqual(kevatOppaat2027b.map((p) => p.slug).sort());
    for (const p of kevatOppaat2027b) {
      expect(blogPosts.filter((b) => b.slug === p.slug)).toHaveLength(1);
      expect(p.tags[0]).toBe(KEVAT2027B_HAKUSANAT[p.slug]);
      expect(BLOG_PRODUCT_THEMES[KEVAT2027B_TEEMAT[p.slug] as keyof typeof BLOG_PRODUCT_THEMES], p.slug).toBeDefined();
      expect(sitemap).toContain(`"${p.slug}"`);
      expect(BLOG_VASTAUKSET[p.slug], p.slug).toBe(KEVAT2027B_VASTAUKSET[p.slug]);
      expect(KEVAT2027B_VASTAUKSET[p.slug]).not.toMatch(DASHES);
      expect(KEVAT2027B_VASTAUKSET[p.slug]).not.toMatch(HEDGES);
    }
  });

  it("30v- ja 40v-artikkelit eivät kilpaile miesten ikäsivujen kanssa: ei miehen ikähakua titlessä, linkki miesten sivulle", () => {
    const p30 = kevatOppaat2027b.find((p) => p.slug.startsWith("30v"))!;
    const p40 = kevatOppaat2027b.find((p) => p.slug.startsWith("40v"))!;
    for (const p of [p30, p40]) expect(p.title).not.toMatch(/vuotiaalle miehelle/i);
    expect(linkit(p30)).toContain("/lahjat/30-vuotiaalle-miehelle");
    expect(linkit(p40)).toContain("/lahjat/40-vuotiaalle-miehelle");
  });

  it.each(kevatOppaat2027b.map((p) => [p.slug, p] as const))("%s: tekstisäännöt, pituus, linkit ja FAQPage", (_s, p) => {
    const t = teksti(p);
    expect(t).not.toMatch(DASHES);
    expect(t).not.toMatch(HEDGES);
    expect(t).not.toMatch(/suosituin|myydyin|asiakkaamme kertovat|arvostelu|suomen paras|maailman paras|varastossa|loppu(?:unut|i varastosta)|joulu/i);
    const eurot = [...t.matchAll(/(\d+(?:,\d+)?) ?€/g)].map((m) => m[1]);
    if (p.slug === ABI) expect(eurot.every((e) => RYHMA_HINTALAUSE.includes(`${e} €`)), eurot.join(" ")).toBe(true);
    else expect(eurot.every((e) => e === TOIMITUSMAKSU_TEKSTI), eurot.join(" ")).toBe(true);
    expect(p.metaTitle.length).toBeLessThan(60);
    expect(p.metaDescription.length).toBeLessThan(155);
    expect(sanat(p.content)).toBeGreaterThanOrEqual(800);
    expect(sanat(p.content)).toBeLessThanOrEqual(1200);
    const l = linkit(p);
    const tuoteLinkit = l.filter((x) => x.startsWith("/tuote/"));
    for (const x of tuoteLinkit) expect(tuotteet.has(x.slice(7)), x).toBe(true);
    if (p.slug === ABI) {
      expect(l).toContain("/abipaidat");
      const kaupungit = l.filter((x) => x.startsWith("/abipaidat/")).map((x) => x.slice("/abipaidat/".length));
      expect(new Set(kaupungit).size).toBeGreaterThanOrEqual(5);
      for (const k of kaupungit) expect(ABIKAUPUNKI_SLUGIT as readonly string[]).toContain(k);
    } else {
      expect(new Set(tuoteLinkit).size).toBeGreaterThanOrEqual(5);
    }
    for (const x of l) expect(LANDING_REDIRECTS[x], x).toBeUndefined();
    // Lahjasivu tai abipaitojen artikkelissa ryhmätilaussivu (tarkistettu yllä).
    expect(l.some((x) => x.startsWith("/lahjat/")) || p.slug === ABI).toBe(true);
    const faq = p.faq ?? [];
    expect(faq.length).toBeGreaterThanOrEqual(3);
    expect(faq.length).toBeLessThanOrEqual(5);
    const graph = buildBlogPostJsonLd(p, faq)["@graph"] as Record<string, unknown>[];
    expect(graph.map((g) => g["@type"])).toContain("FAQPage");
  });
});
