import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { AbiTilausohje } from "@/components/AbiTilausohje";
import { ABI_TAKARAJA_TEKSTI, PENKKARIT_TEKSTI } from "@/data/ryhmapaidat";

describe("Abipaitojen tilausohje (22.12.2026)", () => {
  it("näyttää takarajan, penkkaripäivän, hinnat ja sähköpostin ilman ajatusviivoja", () => {
    const { container } = render(<AbiTilausohje />);
    const t = container.textContent || "";
    expect(ABI_TAKARAJA_TEKSTI).toBe("to 14.1.2027");
    expect(t).toContain(ABI_TAKARAJA_TEKSTI);
    expect(t).toContain(PENKKARIT_TEKSTI);
    expect(t).toMatch(/\d+,\d\d €/);
    expect(t).toContain("huumorikauppa@gmail.com");
    expect(t).toMatch(/kokotaulukko/i);
    expect(t).not.toMatch(/[–—]/);
  });
});
