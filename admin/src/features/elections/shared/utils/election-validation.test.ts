import { describe, expect, it } from "vitest";
import {
  electionCandidateSchema,
  electionSettingSchema,
} from "./election-validation";

describe("electionSettingSchema", () => {
  it("validates a valid election setting and converts empty dates to null", () => {
    const result = electionSettingSchema.safeParse({
      slug: "oita-pref-governor-2027",
      title: "2027年 大分県知事選挙",
      is_published: false,
      show_on_top: false,
      notice_date: "",
      early_voting_start: "2027-03-20",
      early_voting_end: "2027-04-03",
      voting_date: "2027-04-04",
      policy_note: "掲載ルール",
      issue_fields: [{ key: "dx", label: "行財政・DX" }],
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.notice_date).toBeNull();
      expect(result.data.voting_date).toBe("2027-04-04");
      expect(result.data.issue_fields).toEqual([
        { key: "dx", label: "行財政・DX" },
      ]);
    }
  });

  it("rejects invalid slug characters", () => {
    const result = electionSettingSchema.safeParse({
      slug: "Oita_2027",
      title: "2027年 大分県知事選挙",
      is_published: false,
      show_on_top: false,
      policy_note: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("electionCandidateSchema", () => {
  it("validates candidate payload with social links, press sources, and answers", () => {
    const result = electionCandidateSchema.safeParse({
      election_id: "11111111-1111-4111-8111-111111111111",
      election_slug: "oita-pref-governor-2027",
      district: "",
      name: "大分 太郎",
      kana: "おおいた たろう",
      age: 52,
      status: "現職",
      party_support: "無所属",
      profile_summary: "県庁職員、市議会議員を経て現職。",
      policy_tags: ["子育て支援", "防災"],
      avatar_url: "",
      social_links: [{ type: "x", url: "https://x.com/oita", label: "X" }],
      source_category: "gazette",
      gazette_url: "https://example.com/gazette.pdf",
      gazette_published_at: "2027-03-28",
      press_summary: "出馬会見での主な説明。",
      press_sources: [
        {
          title: "出馬会見記事",
          url: "https://example.com/press",
          date: "2027-01-15",
        },
      ],
      is_ai_summarized: true,
      issue_answers: { childcare_education: "給食費支援" },
      contact_status: "回答済",
      direct_headline: "子育てと防災に注力",
      direct_answers: { priority_policy: "子ども医療費の無償化拡充" },
      answered_at: "2027-02-01",
      election_result: "elected",
      vote_count: 123456,
      is_published: false,
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.district).toBeNull();
      expect(result.data.avatar_url).toBeNull();
      expect(result.data.election_result).toBe("elected");
      expect(result.data.vote_count).toBe(123456);
    }
  });

  it("rejects negative vote_count and invalid election_result", () => {
    const result = electionCandidateSchema.safeParse({
      election_id: "11111111-1111-4111-8111-111111111111",
      election_slug: "oita-pref-governor-2027",
      name: "大分 太郎",
      kana: "おおいた たろう",
      status: "現職",
      party_support: "無所属",
      profile_summary: "",
      policy_tags: [],
      social_links: [],
      press_summary: "",
      press_sources: [],
      is_ai_summarized: false,
      issue_answers: {},
      contact_status: "未依頼",
      direct_headline: "",
      direct_answers: {},
      election_result: "lost",
      vote_count: -10,
      is_published: false,
    });

    expect(result.success).toBe(false);
  });
});
