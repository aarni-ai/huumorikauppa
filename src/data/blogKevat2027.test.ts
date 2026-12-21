import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { blogPosts } from "./blog";
import { kevatOppaat2027, KEVAT2027_HAKUSANAT, KEVAT2027_TEEMAT, ystavanpaivaArtikkelilause } from "./blogKevat2027";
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

describe("blogi: kevätkausi 2027 (21.12.2026)", () => {
  it("3 artikkelia blogPosts-listassa, hakusana ensimmäisenä tagina, teema olemassa, sivukartassa", () => {
    expect(kevatOppaat2027).toHaveLength(3);
    expect(Object.keys(KEVAT2027_HAKUSANAT).sort()).toEqual(kevatOppaat2027.map((p) => p.slug).sort());
    for (const p of kevatOppaat2027) {
      expect(blogPosts.filter((b) => b.slug === p.slug)).toHaveLength(1);
      expect(p.tags[0]).toBe(KEVAT2027_HAKUSANAT[p.slug]);
      expect(BLOG_PRODUCT_THEMES[KEVAT2027_TEEMAT[p.slug] as keyof typeof BLOG_PRODUCT_THEMES], p.slug).toBeDefined();
      expect(sitemap).toContain(`"${p.slug}"`);
    }
  });

  it.each(kevatOppaat2027.map((p) => [p.slug, p] as const))("%s: tekstisäännöt, pituus, linkit ja FAQPage", (_s, p) => {
    const t = teksti(p);
    expect(t).not.toMatch(DASHES);
    expect(t).not.toMatch(HEDGES);
    expect(t).not.toMatch(/suosituin|myydyin|asiakkaamme kertovat|arvostelu|suomen paras|maailman paras|varastossa|loppu(?:unut|i varastosta)|joulu/i);
    const eurot = [...t.matchAll(/(\d+(?:,\d+)?) ?€/g)].map((m) => m[1]);
    expect(eurot.every((e) => e === TOIMITUSMAKSU_TEKSTI), eurot.join(" ")).toBe(true);
    expect(p.metaTitle.length).toBeLessThan(60);
    expect(p.metaDescription.length).toBeLessThan(155);
    expect(sanat(p.content)).toBeGreaterThanOrEqual(800);
    expect(sanat(p.content)).toBeLessThanOrEqual(1200);
    const l = linkit(p);
    const tuoteLinkit = l.filter((x) => x.startsWith("/tuote/"));
    expect(new Set(tuoteLinkit).size).toBeGreaterThanOrEqual(5);
    for (const x of tuoteLinkit) expect(tuotteet.has(x.slice(7)), x).toBe(true);
    for (const x of l) expect(LANDING_REDIRECTS[x], x).toBeUndefined();
    expect(l.some((x) => x.startsWith("/lahjat/"))).toBe(true);
    const faq = p.faq ?? [];
    expect(faq.length).toBeGreaterThanOrEqual(3);
    expect(faq.length).toBeLessThanOrEqual(5);
    const graph = buildBlogPostJsonLd(p, faq)["@graph"] as Record<string, unknown>[];
    expect(graph.map((g) => g["@type"])).toContain("FAQPage");
  });

  it("ystävänpäivän tilauspäivä näkyy vain tilausaikana (kiinnitetty kello)", () => {
    expect(ystavanpaivaArtikkelilause(Date.parse("2027-01-10T10:00:00Z"))).toBe("Ystävänpäivään su 14.2. paketti ehtii, kun tilaat viimeistään pe 22.1.");
    expect(ystavanpaivaArtikkelilause(Date.parse("2027-01-22T21:59:00Z"))).not.toBe("");
    expect(ystavanpaivaArtikkelilause(Date.parse("2027-01-22T22:00:00Z"))).toBe("");
  });
});
