import { describe, it, expect, beforeEach } from "vitest";
import { toimitusTila, kassanToimitusKehotus } from "@/lib/ostoskori";
import { abVersio, asetaAbVersio } from "@/lib/abTestit";
import type { Product } from "@/types/product";

// Kassan pudotusajo 22.12.2026: kassan kehotus ilmaiseen toimitukseen ja päättynyt koon esivalintatesti.
const tuote = (slug: string, price: number): Product => ({
  id: slug, slug, name: slug, category: "t-paidat", humor_type: "yleinen", price, stock: 99, description: "", images: [],
  variants: { variant_map: { "Musta|M": 1, "Musta|L": 2 } }, is_featured: false, is_new: false, is_gift_idea: false,
});
const paita = tuote("oispa-kaljaa-t-paita", 24.9);

describe("Kassan toimituskehotus", () => {
  it("yksi tuote: lisää 1 tuote", () => {
    expect(kassanToimitusKehotus(toimitusTila([{ product: paita, quantity: 1 }]))).toBe("Lisää 1 tuote, niin toimitus on ilmainen");
  });
  it("ilmainen toimitus: ei kehotusta", () => {
    expect(kassanToimitusKehotus(toimitusTila([{ product: paita, quantity: 2 }]))).toBe("");
  });
  it("alennuskoodilla euromäärä pilkulla", () => {
    expect(kassanToimitusKehotus(toimitusTila([{ product: paita, quantity: 1 }], { alennus: true }))).toMatch(/^Lisää tuotteita \d+,\d\d € edestä, niin toimitus on ilmainen$/);
  });
  it("tyhjä kori: ei kehotusta", () => {
    expect(kassanToimitusKehotus(toimitusTila([]))).toBe("");
  });
});

describe("Koon esivalintatesti päättynyt", () => {
  beforeEach(() => asetaAbVersio("koko", null));
  it("kaikki saavat version a", () => {
    for (let i = 0; i < 20; i++) {
      asetaAbVersio("koko", null);
      expect(abVersio("koko")).toBe("a");
    }
  });
});
