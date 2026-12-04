import { describe, expect, it } from "vitest";
import {
  buildMeetingTypeFilterOptions,
  buildMeetingTypeFormOptions,
  getDefaultMeetingType,
} from "./minutes-mode-options";

describe("minutes-mode-options", () => {
  it("returns standard options when plenaryOnly is false", () => {
    expect(buildMeetingTypeFormOptions({ plenaryOnly: false })).toEqual([
      { value: "本会議", label: "本会議" },
      { value: "委員会", label: "委員会" },
    ]);
    expect(buildMeetingTypeFilterOptions({ plenaryOnly: false })).toEqual([
      { value: "", label: "すべて" },
      { value: "本会議", label: "本会議" },
      { value: "委員会", label: "委員会" },
    ]);
    expect(getDefaultMeetingType(false)).toBe("本会議");
  });

  it("returns 定例会 and 臨時会 when plenaryOnly is true", () => {
    expect(buildMeetingTypeFormOptions({ plenaryOnly: true })).toEqual([
      { value: "定例会", label: "定例会" },
      { value: "臨時会", label: "臨時会" },
    ]);
    expect(buildMeetingTypeFilterOptions({ plenaryOnly: true })).toEqual([
      { value: "", label: "すべて" },
      { value: "定例会", label: "定例会" },
      { value: "臨時会", label: "臨時会" },
    ]);
    expect(getDefaultMeetingType(true)).toBe("定例会");
  });

  it("preserves existing legacy meeting_type when editing or filtering", () => {
    expect(
      buildMeetingTypeFormOptions({
        plenaryOnly: true,
        currentType: "本会議",
      })
    ).toEqual([
      { value: "定例会", label: "定例会" },
      { value: "臨時会", label: "臨時会" },
      { value: "本会議", label: "本会議" },
    ]);
    expect(
      buildMeetingTypeFilterOptions({
        plenaryOnly: false,
        currentType: "定例会",
      })
    ).toEqual([
      { value: "", label: "すべて" },
      { value: "本会議", label: "本会議" },
      { value: "委員会", label: "委員会" },
      { value: "定例会", label: "定例会" },
    ]);
  });
});
