import { describe, expect, it } from "vitest";
import { buildPlenaryCards } from "./build-committees-cards";

const sampleMeetings = [
  {
    id: 10,
    title: "令和8年 第1回定例会（3月）",
    meetingType: "定例会" as const,
    sessionCount: 4,
    sessionIds: [101, 102],
  },
  {
    id: 11,
    title: "令和8年 第1回臨時会",
    meetingType: "臨時会" as const,
    sessionCount: 1,
    sessionIds: [103],
  },
];

describe("buildPlenaryCards", () => {
  it("builds one card per meeting in plenaryOnly mode", () => {
    expect(
      buildPlenaryCards({ plenaryMeetings: sampleMeetings, plenaryOnly: true })
    ).toEqual([
      {
        key: "meeting-10",
        href: "/committees/plenary?meetingId=10",
        badge: "定例会",
        badgeVariant: "plenary",
        title: "令和8年 第1回定例会（3月）",
        sessionCount: 4,
        sessionIds: [101, 102],
      },
      {
        key: "meeting-11",
        href: "/committees/plenary?meetingId=11",
        badge: "臨時会",
        badgeVariant: "extraordinary",
        title: "令和8年 第1回臨時会",
        sessionCount: 1,
        sessionIds: [103],
      },
    ]);
  });

  it("builds a single combined plenary card in standard mode", () => {
    expect(
      buildPlenaryCards({ plenaryMeetings: sampleMeetings, plenaryOnly: false })
    ).toEqual([
      {
        key: "plenary-all",
        href: "/committees/plenary",
        badge: "本会議",
        badgeVariant: "plenary",
        title: "本会議",
        sessionCount: 2,
        sessionIds: [101, 102, 103],
      },
    ]);
  });

  it("returns an empty list when no plenary meetings exist", () => {
    expect(
      buildPlenaryCards({ plenaryMeetings: [], plenaryOnly: true })
    ).toEqual([]);
  });
});
