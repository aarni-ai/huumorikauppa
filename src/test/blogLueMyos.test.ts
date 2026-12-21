import { describe, it, expect } from "vitest";
import { blogPosts } from "@/data/blog";
import { LUE_MYOS } from "@/data/blogLueMyos";

describe("Lue myös: vanhoista top-blogeista uusiin (2026-12-22)", () => {
  const slugit = new Set(blogPosts.map((p) => p.slug));
  it.each(Object.entries(LUE_MYOS))("%s", (lahde, linkit) => {
    expect(slugit.has(lahde)).toBe(true);
    const p = blogPosts.find((b) => b.slug === lahde)!;
    expect(p.content).toContain("## Lue myös");
    for (const l of linkit) {
      expect(slugit.has(l.href.replace("/blogi/", "")), l.href).toBe(true);
      expect(p.content).toContain(`](${l.href})`);
    }
  });
});
