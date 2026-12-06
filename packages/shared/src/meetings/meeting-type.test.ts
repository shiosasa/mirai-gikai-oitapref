import { describe, expect, it } from "vitest";
import { isMeetingType, isPlenaryMeetingType } from "./meeting-type";

describe("meeting-type", () => {
  it("treats 本会議, 定例会, and 臨時会 as plenary meeting types", () => {
    expect(isPlenaryMeetingType("本会議")).toBe(true);
    expect(isPlenaryMeetingType("定例会")).toBe(true);
    expect(isPlenaryMeetingType("臨時会")).toBe(true);
    expect(isPlenaryMeetingType("委員会")).toBe(false);
    expect(isPlenaryMeetingType("その他")).toBe(false);
    expect(isPlenaryMeetingType(null)).toBe(false);
    expect(isPlenaryMeetingType(undefined)).toBe(false);
  });

  it("recognizes valid meeting types including 委員会", () => {
    expect(isMeetingType("本会議")).toBe(true);
    expect(isMeetingType("定例会")).toBe(true);
    expect(isMeetingType("臨時会")).toBe(true);
    expect(isMeetingType("委員会")).toBe(true);
    expect(isMeetingType("その他")).toBe(false);
    expect(isMeetingType(null)).toBe(false);
  });
});
