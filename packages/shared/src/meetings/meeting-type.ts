export const PLENARY_MEETING_TYPES = ["本会議", "定例会", "臨時会"] as const;
export type PlenaryMeetingType = (typeof PLENARY_MEETING_TYPES)[number];
export type MeetingType = PlenaryMeetingType | "委員会";

export const ALL_MEETING_TYPES: readonly MeetingType[] = [
  ...PLENARY_MEETING_TYPES,
  "委員会",
];

/** 「本会議」「定例会」「臨時会」を本会議系として扱う */
export function isPlenaryMeetingType(
  meetingType: string | null | undefined
): meetingType is PlenaryMeetingType {
  return (
    meetingType === "本会議" ||
    meetingType === "定例会" ||
    meetingType === "臨時会"
  );
}

/** サポート対象の会議区分（本会議系または委員会）かを判定する */
export function isMeetingType(
  meetingType: string | null | undefined
): meetingType is MeetingType {
  return isPlenaryMeetingType(meetingType) || meetingType === "委員会";
}
