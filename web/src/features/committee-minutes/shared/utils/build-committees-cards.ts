import type { MeetingType } from "@mirai-gikai/shared/meetings/meeting-type";

export type PlenaryCardInput = {
  id: number;
  title: string;
  meetingType: MeetingType;
  sessionCount: number;
  sessionIds: number[];
};

export type PlenaryCardItem = {
  key: string;
  href: string;
  badge: string;
  badgeVariant: "plenary" | "extraordinary";
  title: string;
  sessionCount: number;
  sessionIds: number[];
};

/**
 * 「本会議・委員会」一覧ページに表示する本会議系カードを組み立てる。
 * 「本会議のみ（定例会・臨時会）」モード時は、登録された会議（令和8年第1回定例会等）ごとにカードを並べる。
 */
export function buildPlenaryCards({
  plenaryMeetings,
  plenaryOnly,
}: {
  plenaryMeetings: readonly PlenaryCardInput[];
  plenaryOnly: boolean;
}): PlenaryCardItem[] {
  if (plenaryMeetings.length === 0) return [];

  if (plenaryOnly) {
    return plenaryMeetings.map((meeting) => ({
      key: `meeting-${meeting.id}`,
      href: `/committees/plenary?meetingId=${meeting.id}`,
      badge: meeting.meetingType,
      badgeVariant:
        meeting.meetingType === "臨時会" ? "extraordinary" : "plenary",
      title: meeting.title,
      sessionCount: meeting.sessionCount,
      sessionIds: meeting.sessionIds,
    }));
  }

  return [
    {
      key: "plenary-all",
      href: "/committees/plenary",
      badge: "本会議",
      badgeVariant: "plenary",
      title: "本会議",
      sessionCount: plenaryMeetings.length,
      sessionIds: plenaryMeetings.flatMap((meeting) => meeting.sessionIds),
    },
  ];
}
