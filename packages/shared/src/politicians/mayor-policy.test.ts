import { describe, expect, it } from "vitest";
import { extractMayorPolicy, formatMayorPolicyHeading } from "./mayor-policy";

describe("shared mayor policy preview", () => {
  it("uses the same pillar and motto recognition for admin and public views", () => {
    expect(
      extractMayorPolicy(
        "「確認用方針」を基本方針とし、「A」、「B」、「C」、「D」と「E」の５つの柱。"
      )
    ).toEqual({ motto: "確認用方針", pillars: ["A", "B", "C", "D", "E"] });
  });

  it("supports fewer or more than five pillars", () => {
    expect(
      extractMayorPolicy(
        "「安心」を基本方針とし、「子育て」「防災」「産業」の3つの柱。"
      )
    ).toEqual({ motto: "安心", pillars: ["子育て", "防災", "産業"] });

    expect(
      extractMayorPolicy(
        "「A」「B」「C」「D」「E」「F」「G」の7つをまちづくりの柱としています。"
      ).pillars
    ).toEqual(["A", "B", "C", "D", "E", "F", "G"]);

    expect(formatMayorPolicyHeading(3)).toBe("まちづくりの3つの柱");
    expect(formatMayorPolicyHeading(7)).toBe("まちづくりの7つの柱");
    expect(formatMayorPolicyHeading(0)).toBe("まちづくりの柱");
  });

  it("never invents pillars for unrelated or cleared biography text", () => {
    expect(extractMayorPolicy(null)).toEqual({ motto: null, pillars: [] });
    expect(extractMayorPolicy("経歴のみです。")).toEqual({ motto: null, pillars: [] });
  });
});
