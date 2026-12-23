import { describe, expect, it } from "vitest";
import { buildHeaderNavLinks } from "./build-header-nav-links";

describe("buildHeaderNavLinks", () => {
  it("includes all links when all sections are visible", () => {
    expect(
      buildHeaderNavLinks({
        showQuestions: true,
        showTopics: true,
        showCommittees: true,
        mayorLabel: "知事",
      })
    ).toEqual([
      { href: "/", label: "トップページ" },
      { href: "/general-questions", label: "一般質問" },
      { href: "/topics", label: "トピックス" },
      { href: "/committees", label: "本会議・委員会" },
      { href: "/politicians", label: "知事・議員紹介" },
      { href: "/budget-navi", label: "予算ナビ" },
    ]);
  });

  it("omits hidden sections while keeping home and politicians", () => {
    expect(
      buildHeaderNavLinks({
        showQuestions: false,
        showTopics: false,
        showCommittees: false,
        mayorLabel: "市長",
      })
    ).toEqual([
      { href: "/", label: "トップページ" },
      { href: "/politicians", label: "市長・議員紹介" },
      { href: "/budget-navi", label: "予算ナビ" },
    ]);
  });

  it("uses custom committees label when provided", () => {
    expect(
      buildHeaderNavLinks({
        showQuestions: false,
        showTopics: true,
        showCommittees: true,
        committeesLabel: "定例会・臨時会",
        mayorLabel: "町長",
      })
    ).toEqual([
      { href: "/", label: "トップページ" },
      { href: "/topics", label: "トピックス" },
      { href: "/committees", label: "定例会・臨時会" },
      { href: "/politicians", label: "町長・議員紹介" },
      { href: "/budget-navi", label: "予算ナビ" },
    ]);
  });

  it("omits politicians link when showPoliticians is false", () => {
    expect(
      buildHeaderNavLinks({
        showQuestions: true,
        showTopics: false,
        showCommittees: true,
        showPoliticians: false,
        showBudgetNavi: false,
        mayorLabel: "知事",
      })
    ).toEqual([
      { href: "/", label: "トップページ" },
      { href: "/general-questions", label: "一般質問" },
      { href: "/committees", label: "本会議・委員会" },
    ]);
  });
});
