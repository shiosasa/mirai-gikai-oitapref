import type { MeetingType } from "@mirai-gikai/shared/meetings/meeting-type";

export type SelectOption = {
  value: string;
  label: string;
};

const PLENARY_ONLY_TYPES: readonly MeetingType[] = ["定例会", "臨時会"];
const STANDARD_TYPES: readonly MeetingType[] = ["本会議", "委員会"];

function buildUniqueOptions(
  baseTypes: readonly MeetingType[],
  currentType?: string | null
): SelectOption[] {
  const options: SelectOption[] = baseTypes.map((type) => ({
    value: type,
    label: type,
  }));
  if (currentType && !baseTypes.includes(currentType as MeetingType)) {
    options.push({ value: currentType, label: currentType });
  }
  return options;
}

/**
 * 会議フォームの区分選択肢を組み立てる。
 * 「本会議のみ」モード時は「定例会」「臨時会」を基本としつつ、
 * 既存レコードの区分（例: 本会議）も壊さずに選択できるように維持する。
 */
export function buildMeetingTypeFormOptions({
  plenaryOnly,
  currentType,
}: {
  plenaryOnly: boolean;
  currentType?: string | null;
}): SelectOption[] {
  const baseTypes = plenaryOnly ? PLENARY_ONLY_TYPES : STANDARD_TYPES;
  return buildUniqueOptions(baseTypes, currentType);
}

/**
 * 議事録一覧の絞り込み用区分選択肢を組み立てる。
 */
export function buildMeetingTypeFilterOptions({
  plenaryOnly,
  currentType,
}: {
  plenaryOnly: boolean;
  currentType?: string | null;
}): SelectOption[] {
  const baseTypes = plenaryOnly ? PLENARY_ONLY_TYPES : STANDARD_TYPES;
  return [
    { value: "", label: "すべて" },
    ...buildUniqueOptions(baseTypes, currentType),
  ];
}

/**
 * 新規会議追加時の既定の会議区分を返す。
 */
export function getDefaultMeetingType(plenaryOnly: boolean): MeetingType {
  return plenaryOnly ? "定例会" : "本会議";
}
