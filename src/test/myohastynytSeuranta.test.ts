import { describe, it, expect } from "vitest";
import { myohastynytSeuranta } from "../../api/_lib/valvonta.js";

describe("Myöhästynyt seurantaviesti", () => {
  const nyt = new Date("2026-12-21T10:00:00Z");
  it("ohittaa, kun paketti toimitettiin yli vuorokausi sitten", () => {
    expect(myohastynytSeuranta("2026-12-16T09:00:00Z", nyt)).toBe(true);
  });
  it("lähettää, kun toimitus on tuore tai puuttuu", () => {
    expect(myohastynytSeuranta("2026-12-21T08:00:00Z", nyt)).toBe(false);
    expect(myohastynytSeuranta(null, nyt)).toBe(false);
    expect(myohastynytSeuranta("ei päivä", nyt)).toBe(false);
  });
});

import { palautuiLahettajalle } from "../../api/_lib/valvonta.js";
describe("Palautunut paketti", () => {
  it("tunnistaa Printifyn return to sender -rivin", () => {
    expect(palautuiLahettajalle({ line_items: [{ status: "shipment_return_to_sender" }] })).toBe(true);
    expect(palautuiLahettajalle({ line_items: [{ status: "shipment_delivered" }] })).toBe(false);
    expect(palautuiLahettajalle(null)).toBe(false);
  });
});
