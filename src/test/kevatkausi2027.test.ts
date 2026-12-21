/** Kevätkausi 2027 (21.12.2026): kiinnitetyllä kellolla vaiheet, banneri ja etusivun nosto 27.12. alkaen. */
import { describe, expect, it } from "vitest";
import {
  activeBannerTheme, LASKIAINEN_TILAUSPAIVA_ISO, YSTAVANPAIVA_TILAUSPAIVA_ISO, ystavanpaivaLause, helsinkiTimeToUtcMs,
} from "@/data/campaignSchedule";
import { kampanjaVaihe, kampanjaNosto, KEVATKAUSI_VAIHEET } from "@/data/kampanjat";
import { joulunLahjakorttiAika } from "@/data/tilauspaivat";
import { BANNER_CONTENT } from "@/components/SeasonalBanner";

const t = (y: number, m: number, d: number, h = 12, mi = 0) => helsinkiTimeToUtcMs(y, m, d, h, mi);
const DASHES = /[–—]/;

describe("Kevätkausi 2027", () => {
  it("tilauspäivät lasketaan toimitusajasta (15 arkipäivää, perillä juhlaa edeltävänä arkipäivänä)", () => {
    expect(LASKIAINEN_TILAUSPAIVA_ISO).toBe("2027-01-15");
    expect(YSTAVANPAIVA_TILAUSPAIVA_ISO).toBe("2027-01-22");
  });

  it("26.12. joulun lahjakorttiaika, 27.12. klo 0 kevätkausi: banneri ja vaihe vaihtuvat", () => {
    expect(joulunLahjakorttiAika(t(2026, 12, 26, 23, 59))).toBe(true);
    expect(activeBannerTheme(t(2026, 12, 26, 23, 59))).toBeNull();
    expect(kampanjaVaihe(t(2026, 12, 26, 23, 59))).toBeNull();
    expect(joulunLahjakorttiAika(t(2026, 12, 27, 0, 0))).toBe(false);
    expect(activeBannerTheme(t(2026, 12, 27, 0, 0))).toBe("ystavanpaiva");
    expect(kampanjaVaihe(t(2026, 12, 27, 0, 0))).toBe("uusivuosi");
  });

  it("vaiheet peräkkäin ilman aukkoja 27.12.-31.3.", () => {
    expect(KEVATKAUSI_VAIHEET.map((v) => [v.id, v.alku, v.loppu])).toEqual([
      ["uusivuosi", "2026-12-27", "2027-01-03"],
      ["ystavanpaiva", "2027-01-04", "2027-01-22"],
      ["merkkipaivat", "2027-01-23", "2027-03-31"],
    ]);
    expect(kampanjaVaihe(t(2027, 1, 3, 23, 59))).toBe("uusivuosi");
    expect(kampanjaVaihe(t(2027, 1, 4, 0, 0))).toBe("ystavanpaiva");
    expect(kampanjaVaihe(t(2027, 1, 23, 0, 0))).toBe("merkkipaivat");
    expect(kampanjaVaihe(t(2027, 4, 1, 0, 0))).toBeNull();
  });

  it("bannerin lause: laskiainen 15.1. loppuun, ystävänpäivä 22.1. loppuun, sitten ei banneria", () => {
    expect(ystavanpaivaLause(t(2027, 1, 15, 23, 59))).toBe(
      "Laskiaiseen su 7.2. ehtii, kun tilaat viimeistään pe 15.1. Ystävänpäivään su 14.2. ehtii, kun tilaat viimeistään pe 22.1.",
    );
    expect(ystavanpaivaLause(t(2027, 1, 16, 0, 0))).toBe("Ystävänpäivään su 14.2. ehtii, kun tilaat viimeistään pe 22.1.");
    expect(activeBannerTheme(t(2027, 1, 22, 23, 59))).toBe("ystavanpaiva");
    expect(activeBannerTheme(t(2027, 1, 23, 0, 0))).toBeNull();
    expect(BANNER_CONTENT.ystavanpaiva.href).toBe("/lahja-kaverille");
  });

  it("etusivun nostot: ei hintoja, ei ajatusviivoja, linkit nykyisille sivuille", () => {
    for (const [ms, vaihe] of [[t(2026, 12, 28), "uusivuosi"], [t(2027, 1, 10), "ystavanpaiva"], [t(2027, 1, 20), "ystavanpaiva"], [t(2027, 2, 1), "merkkipaivat"]] as const) {
      const n = kampanjaNosto(ms)!;
      expect(n.vaihe).toBe(vaihe);
      const teksti = `${n.otsikko} ${n.teksti}`;
      expect(teksti).not.toMatch(DASHES);
      expect(teksti).not.toMatch(/€|alennus|tarjous|loppu/i);
    }
    expect(kampanjaNosto(t(2027, 1, 10))!.teksti).toContain("pe 15.1.");
    expect(kampanjaNosto(t(2027, 1, 20))!.teksti).not.toContain("Laskiai");
    expect(kampanjaNosto(t(2026, 12, 28))!.vaatiiLahjakortin).toBe(true);
  });
});
