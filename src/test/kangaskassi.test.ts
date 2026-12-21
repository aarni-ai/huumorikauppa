/** Kangaskassi omalla painatuksella (2026-12-21): kate vähintään 7 € kassia kohden pienimmässä tilauksessa. */
import { describe, expect, it } from "vitest";
import { KANGASKASSI } from "../../api/_lib/logopaita.js";
import * as K from "../../api/_lib/kate.js";

describe("kangaskassi", () => {
  it("29,90 €/kpl, vähintään 10 kpl, kate vähintään 7 € kassia kohden kaikkien kulujen jälkeen", () => {
    const { hinta, minKpl, kulu, toimitusEka, toimitusLisa } = KANGASKASSI;
    const toimitusPerKpl = (toimitusEka + (minKpl - 1) * toimitusLisa) / minKpl;
    const kate = hinta / (1 + K.ALV) - (kulu + toimitusPerKpl) * K.PRINTIFY_KULUKERROIN - (hinta * K.STRIPE_PROSENTTI + K.STRIPE_KIINTEA / minKpl);
    expect(hinta).toBe(29.9);
    expect(minKpl).toBe(10);
    expect(kate).toBeGreaterThanOrEqual(7);
  });
});
