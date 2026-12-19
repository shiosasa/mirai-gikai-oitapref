import { describe, expect, it } from "vitest";
import {
  extractDistinctDistricts,
  filterCandidatesByDistrict,
  isValidHttpUrl,
  normalizeAnswerRecord,
  normalizeCandidateStatus,
  normalizeContactStatus,
  normalizePressSources,
  normalizeSocialLinks,
  shouldShowElectionOnTop,
  sortCandidatesByKana,
} from "./election-utils";

describe("sortCandidatesByKana", () => {
  it("sorts candidates in Japanese syllabary (kana) order with name tiebreaker", () => {
    const input = [
      { kana: "さとう たろう", name: "佐藤 太郎" },
      { kana: "あべ はなこ", name: "阿部 花子" },
      { kana: "かとう じろう", name: "加藤 次郎" },
      { kana: "あべ いちろう", name: "阿部 一郎" },
    ];
    expect(sortCandidatesByKana(input).map((c) => c.name)).toEqual([
      "阿部 一郎",
      "阿部 花子",
      "加藤 次郎",
      "佐藤 太郎",
    ]);
  });
});

describe("extractDistinctDistricts & filterCandidatesByDistrict", () => {
  it("extracts unique districts following preferredOrder and filters cleanly", () => {
    const candidates = [
      { name: "A", district: "別府市" },
      { name: "B", district: "大分市" },
      { name: "C", district: "別府市" },
      { name: "D", district: null },
      { name: "E", district: "中津市" },
    ];
    expect(
      extractDistinctDistricts(candidates, ["大分市", "別府市"])
    ).toEqual(["大分市", "別府市", "中津市"]);

    expect(
      filterCandidatesByDistrict(candidates, "別府市").map((c) => c.name)
    ).toEqual(["A", "C"]);
    expect(filterCandidatesByDistrict(candidates, null)).toHaveLength(5);
  });
});

describe("shouldShowElectionOnTop", () => {
  it("returns true only when both is_published and show_on_top are true", () => {
    expect(
      shouldShowElectionOnTop({ is_published: true, show_on_top: true })
    ).toBe(true);
    expect(
      shouldShowElectionOnTop({ is_published: false, show_on_top: true })
    ).toBe(false);
    expect(
      shouldShowElectionOnTop({ is_published: true, show_on_top: false })
    ).toBe(false);
  });
});

describe("normalizers", () => {
  it("validates http/https urls only", () => {
    expect(isValidHttpUrl("https://example.com")).toBe(true);
    expect(isValidHttpUrl("http://example.com/a")).toBe(true);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpUrl("")).toBe(false);
  });

  it("normalizes social links and press sources safely", () => {
    expect(
      normalizeSocialLinks([
        { type: "x", url: "https://x.com/test", label: "公式X" },
        { type: "unknown", url: "https://x.com/skip" },
        { type: "youtube", url: "ftp://invalid.com" },
      ])
    ).toEqual([{ type: "x", url: "https://x.com/test", label: "公式X" }]);

    expect(
      normalizePressSources([
        { title: "会見記事", url: "https://example.com/news", date: "2027-03-01" },
        { title: "", url: "https://example.com/skip" },
      ])
    ).toEqual([
      { title: "会見記事", url: "https://example.com/news", date: "2027-03-01" },
    ]);
  });

  it("normalizes statuses and answer records", () => {
    expect(normalizeCandidateStatus("現職")).toBe("現職");
    expect(normalizeCandidateStatus("invalid")).toBe("新人");
    expect(normalizeContactStatus("回答済")).toBe("回答済");
    expect(normalizeContactStatus("unknown")).toBe("未依頼");
    expect(
      normalizeAnswerRecord({ a: "  回答1  ", b: "", c: 123 })
    ).toEqual({ a: "回答1" });
  });
});
