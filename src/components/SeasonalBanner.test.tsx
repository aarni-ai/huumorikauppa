import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { BANNER_CONTENT, SeasonalBanner } from "./SeasonalBanner";
import {
  activeBannerTheme,
  BANNER_SCHEDULE,
  CHRISTMAS_ORDER_END_UTC_MS,
  FATHERS_DAY_ORDER_END_UTC_MS,
  helsinkiTimeToUtcMs,
  nextBannerChangeMs,
} from "@/data/campaignSchedule";
import { CHRISTMAS_DEADLINE_END_UTC_MS, isBeforeChristmasDeadline } from "@/data/christmas";
import { JOULU_PAIVA_TEKSTI, jouluPalkkiLause } from "@/data/tilauspaivat";

const banner = () => (
  <MemoryRouter>
    <SeasonalBanner />
  </MemoryRouter>
);

/** Suomen aika lokakuun lopussa ja marraskuussa on UTC+2 (kesäaika päättyi 25.10.2026). */
/** Suomen seinäkelloaika (kesä- ja talviaika oikein) -> UTC ms. */
const fi = (local: string) => {
  const [p, t = "00:00:00"] = local.split("T");
  const [y, mo, d] = p.split("-").map(Number);
  const [hh, mm, ss] = t.split(":");
  const [sek, ms = "0"] = ss.split(".");
  return helsinkiTimeToUtcMs(y, mo, d, Number(hh), Number(mm), Number(sek), Number(ms.padEnd(3, "0")));
};

afterEach(() => {
  vi.useRealTimers();
});

describe("banner schedule (Europe/Helsinki)", () => {
  it("converts Helsinki wall time to UTC across DST", () => {
    expect(new Date(helsinkiTimeToUtcMs(2026, 10, 28, 23, 59, 59)).toISOString()).toBe("2026-10-28T21:59:59.000Z");
    expect(new Date(helsinkiTimeToUtcMs(2026, 10, 29)).toISOString()).toBe("2026-10-28T22:00:00.000Z");
    // Kesäaika (UTC+3) ennen 25.10.2026
    expect(new Date(helsinkiTimeToUtcMs(2026, 10, 1)).toISOString()).toBe("2026-09-30T21:00:00.000Z");
    // Toimitusajoista laskettu (15 arkipäivää ennen pe 6.11.2026, src/config/toimitus.ts): pe 16.10.2026.
    expect(new Date(FATHERS_DAY_ORDER_END_UTC_MS).toISOString()).toBe("2026-10-16T20:59:59.999Z");
    expect(new Date(CHRISTMAS_ORDER_END_UTC_MS).toISOString()).toBe("2026-12-02T21:59:59.999Z");
    expect(CHRISTMAS_DEADLINE_END_UTC_MS).toBe(CHRISTMAS_ORDER_END_UTC_MS);
  });

  it("Father's Day until 16.10.2026 23:59:59 (computed), Christmas right after", () => {
    expect(activeBannerTheme(fi("2026-10-10T12:00:00"))).toBe("isanpaiva");
    expect(activeBannerTheme(fi("2026-10-16T23:59:59"))).toBe("isanpaiva");
    expect(activeBannerTheme(fi("2026-10-16T23:59:59.999"))).toBe("isanpaiva");
    expect(activeBannerTheme(fi("2026-10-17T00:00:00"))).toBe("joulu");
    expect(activeBannerTheme(fi("2026-10-28T12:00:00"))).toBe("joulu");
  });

  it("Black Friday 23.-30.11., Christmas until 2.12.2026 23:59:59 (all product types), nothing from 3.12.2026 00:00:00", () => {
    // Kampanjakalenteri (src/data/kampanjat.ts); 2.11.2026 alkaen t-paidoilla ja hupparilla sama tilauspäivä (15 arkipäivää).
    expect(activeBannerTheme(fi("2026-11-22T23:59:59.999"))).toBe("joulu");
    expect(activeBannerTheme(fi("2026-11-23T00:00:00"))).toBe("black-friday");
    expect(activeBannerTheme(fi("2026-11-30T23:59:59.999"))).toBe("black-friday");
    expect(activeBannerTheme(fi("2026-12-01T00:00:00"))).toBe("joulu");
    expect(activeBannerTheme(fi("2026-12-02T23:59:59"))).toBe("joulu");
    expect(activeBannerTheme(fi("2026-12-03T00:00:00"))).toBeNull();
    // Kevätkausi 2027 (21.12.2026): 27.12. alkaen laskiaisen ja ystävänpäivän tilauspäivät (src/test/kevatkausi2027.test.ts).
    expect(activeBannerTheme(fi("2026-12-26T23:59:59"))).toBeNull();
    expect(activeBannerTheme(fi("2027-01-01T12:00:00"))).toBe("ystavanpaiva");
    expect(activeBannerTheme(fi("2027-01-23T00:00:00"))).toBeNull();
    expect(isBeforeChristmasDeadline(fi("2026-12-02T23:59:59"))).toBe(true);
    expect(isBeforeChristmasDeadline(fi("2026-12-03T00:00:00"))).toBe(false);
  });

  it("slots are ordered, contiguous at the switch and non-overlapping", () => {
    for (let i = 1; i < BANNER_SCHEDULE.length; i++) {
      // Kevätkausi 2027 alkaa vasta 27.12. (joulun lahjakorttiaika välissä): ei päällekkäisyyttä.
      if (BANNER_SCHEDULE[i].theme === "ystavanpaiva") expect(BANNER_SCHEDULE[i].fromMs).toBeGreaterThan(BANNER_SCHEDULE[i - 1].untilMs);
      else expect(BANNER_SCHEDULE[i].fromMs).toBe(BANNER_SCHEDULE[i - 1].untilMs + 1);
    }
    expect(nextBannerChangeMs(fi("2026-10-10T12:00:00"))).toBe(fi("2026-10-17T00:00:00"));
    expect(nextBannerChangeMs(fi("2026-11-01T12:00:00"))).toBe(fi("2026-11-23T00:00:00"));
    expect(nextBannerChangeMs(fi("2026-11-25T12:00:00"))).toBe(fi("2026-12-01T00:00:00"));
    expect(nextBannerChangeMs(fi("2026-12-01T12:00:00"))).toBe(fi("2026-12-03T00:00:00"));
    expect(nextBannerChangeMs(fi("2026-12-03T00:00:00"))).toBe(fi("2026-12-27T00:00:00"));
    expect(nextBannerChangeMs(fi("2027-01-23T00:00:00"))).toBeNull();
  });
});

describe("SeasonalBanner", () => {
  it("is not part of server-rendered/static HTML (client-side only)", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(fi("2026-10-21T12:00:00"));
    expect(renderToString(banner())).toBe("");
  });

  it("16.10 23:59:59 shows the Father's Day banner linking to /isanpaivalahja", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(fi("2026-10-16T23:59:59"));
    render(banner());
    expect(screen.getByText(/8\.11\.2026/)).toBeInTheDocument();
    expect(screen.getByText(/16\.10\.2026/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Katso isänpäivälahjat" })).toHaveAttribute("href", "/isanpaivalahja");
    expect(screen.getByRole("complementary", { name: "Tilausmuistutus" })).toHaveAttribute("data-banner", "isanpaiva");
  });

  it("17.10 00:00:00 shows the Christmas banner with the computed promise", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(fi("2026-10-17T00:00:00"));
    render(banner());
    expect(screen.getByText(new RegExp(jouluPalkkiLause(Date.parse("2026-10-17T00:00:00+03:00")).replace(/\./g, "\\.")))).toBeInTheDocument();
    expect(screen.queryByText(/isänpäivä/i)).toBeNull();
    expect(screen.getByRole("link", { name: "Joulun viimeiset tilauspäivät" })).toHaveAttribute(
      "href",
      "/joulun-viimeiset-tilauspaivat",
    );
  });

  it("2.12 23:59:59 still shows Christmas, 3.12 00:00:00 only the joulukalenteri (no deadline)", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(fi("2026-12-02T23:59:59"));
    const first = render(banner());
    expect(first.container.querySelector('[data-banner="joulu"]')).not.toBeNull();
    // Joulukuussa joulun banneriin lisätään joulukalenterin linkki (src/data/campaignSchedule.ts joulukalenteriNosto).
    expect(screen.getByRole("link", { name: "Joulukalenteri: päivän luukku auki" })).toHaveAttribute("href", "/joulukalenteri");
    first.unmount();
    vi.setSystemTime(fi("2026-12-03T00:00:00"));
    const { container } = render(banner());
    expect(container.querySelector('[data-banner="joulu"]')).toBeNull();
    expect(container.querySelector('[data-banner="joulukalenteri"]')).not.toBeNull();
    expect(container.textContent).not.toMatch(/tilauspäivä|tilaa viimeistään/i);
  });

  it("joulukalenteri: teaser before Black Friday, not during Black Friday, open 1.-24.12., nothing on 25.12.", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(fi("2026-11-15T23:59:59"));
    let r = render(banner());
    expect(r.container.querySelector("[data-kalenteri]")).toBeNull();
    r.unmount();
    vi.setSystemTime(fi("2026-11-16T00:00:00"));
    r = render(banner());
    expect(screen.getByRole("link", { name: "Joulukalenteri aukeaa ti 1.12." })).toHaveAttribute("href", "/joulukalenteri");
    r.unmount();
    vi.setSystemTime(fi("2026-11-25T12:00:00"));
    r = render(banner());
    expect(r.container.querySelector('[data-banner="black-friday"]')).not.toBeNull();
    expect(r.container.querySelector("[data-kalenteri]")).toBeNull();
    r.unmount();
    vi.setSystemTime(fi("2026-12-24T23:59:59"));
    r = render(banner());
    expect(r.container.querySelector('[data-kalenteri="auki"]')).not.toBeNull();
    r.unmount();
    vi.setSystemTime(fi("2026-12-25T00:00:00"));
    r = render(banner());
    expect(r.container.textContent).toBe("");
  });

  it("23.11 00:00:00 shows Black Friday with the 30-day lowest price", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(fi("2026-11-23T00:00:00"));
    const { container } = render(banner());
    expect(container.querySelector('[data-banner="black-friday"]')).not.toBeNull();
    expect(container.textContent).toContain("kaksi t-paitaa 44,90 €");
    expect(container.textContent).toContain("alin hinta 30 päivän aikana 24,90 €");
    expect(screen.getByRole("link", { name: "Katso Black Friday -tarjous" })).toHaveAttribute("href", "/black-friday");
  });

  it("switches theme automatically at midnight while the page is open", () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(fi("2026-10-16T23:59:58"));
    const { container } = render(banner());
    expect(container.querySelector("[data-banner]")).toHaveAttribute("data-banner", "isanpaiva");
    act(() => {
      vi.advanceTimersByTime(2_000);
    });
    expect(container.querySelector("[data-banner]")).toHaveAttribute("data-banner", "joulu");
  });

  it("copy has no dashes, link texts are descriptive and themes use dark backgrounds", () => {
    for (const c of Object.values(BANNER_CONTENT)) {
      expect(c.text).not.toMatch(/[–—]/);
      expect(c.linkText).not.toMatch(/^(lue lisää|tästä|klikkaa)$/i);
      expect(c.className).toMatch(/bg-(blue|red|rose)-9\d0 text-white/);
    }
  });
});
