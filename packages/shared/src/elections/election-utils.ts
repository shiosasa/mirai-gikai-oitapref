import {
  DEFAULT_ELECTION_ISSUE_FIELDS,
  ELECTION_CANDIDATE_STATUSES,
  ELECTION_CONTACT_STATUSES,
  ELECTION_SOCIAL_LINK_TYPES,
  ELECTION_SOURCE_CATEGORIES,
  type ElectionCandidateStatus,
  type ElectionContactStatus,
  type ElectionIssueField,
  type ElectionSocialLinkType,
  type ElectionSourceCategory,
} from "./election-constants";

export type ElectionSocialLink = {
  type: ElectionSocialLinkType;
  url: string;
  label?: string;
};

export type ElectionPressSource = {
  title: string;
  url: string;
  date?: string;
};

const VALID_SOCIAL_TYPES = new Set<string>(
  ELECTION_SOCIAL_LINK_TYPES.map((item) => item.type)
);

const VALID_CANDIDATE_STATUSES = new Set<string>(ELECTION_CANDIDATE_STATUSES);
const VALID_CONTACT_STATUSES = new Set<string>(ELECTION_CONTACT_STATUSES);
const VALID_SOURCE_CATEGORIES = new Set<string>(
  ELECTION_SOURCE_CATEGORIES.map((c) => c.value)
);

const JA_COLLATOR = new Intl.Collator("ja-JP", {
  sensitivity: "base",
  numeric: true,
});

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeCandidateStatus(
  value: unknown
): ElectionCandidateStatus {
  if (typeof value === "string" && VALID_CANDIDATE_STATUSES.has(value)) {
    return value as ElectionCandidateStatus;
  }
  return "新人";
}

export function normalizeContactStatus(value: unknown): ElectionContactStatus {
  if (typeof value === "string" && VALID_CONTACT_STATUSES.has(value)) {
    return value as ElectionContactStatus;
  }
  return "未依頼";
}

export function normalizeSourceCategory(
  value: unknown
): ElectionSourceCategory {
  if (typeof value === "string" && VALID_SOURCE_CATEGORIES.has(value)) {
    return value as ElectionSourceCategory;
  }
  return "press";
}

export function normalizeIssueFields(raw: unknown): ElectionIssueField[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: ElectionIssueField[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const key = typeof record.key === "string" ? record.key.trim() : "";
    const label = typeof record.label === "string" ? record.label.trim() : "";
    if (!key || !label || seen.has(key)) continue;
    seen.add(key);
    result.push({ key, label });
  }
  return result;
}

export function resolveEffectiveIssueFields(
  raw: unknown
): ElectionIssueField[] {
  const normalized = normalizeIssueFields(raw);
  return normalized.length > 0 ? normalized : [...DEFAULT_ELECTION_ISSUE_FIELDS];
}

export function getPressSourceDisplayLabel(
  sourceCategory: ElectionSourceCategory,
  isAiSummarized: boolean
): string {
  const entry =
    ELECTION_SOURCE_CATEGORIES.find((c) => c.value === sourceCategory) ??
    ELECTION_SOURCE_CATEGORIES[0];
  return isAiSummarized ? entry.aiLabel : entry.plainLabel;
}

export function formatDateWithWeekdayJa(dateStr: string | null): string {
  if (!dateStr) return "未定";
  const parsed = new Date(`${dateStr}T00:00:00+09:00`);
  if (Number.isNaN(parsed.getTime())) return "未定";
  return parsed.toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
    timeZone: "Asia/Tokyo",
  });
}

export function normalizeSocialLinks(raw: unknown): ElectionSocialLink[] {
  if (!Array.isArray(raw)) return [];
  const result: ElectionSocialLink[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const type =
      typeof record.type === "string" && VALID_SOCIAL_TYPES.has(record.type)
        ? (record.type as ElectionSocialLinkType)
        : null;
    const url = typeof record.url === "string" ? record.url.trim() : "";
    if (!type || !isValidHttpUrl(url)) continue;
    const label =
      typeof record.label === "string" && record.label.trim()
        ? record.label.trim()
        : undefined;
    result.push({ type, url, ...(label ? { label } : {}) });
  }
  return result;
}

export function normalizePressSources(raw: unknown): ElectionPressSource[] {
  if (!Array.isArray(raw)) return [];
  const result: ElectionPressSource[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title.trim() : "";
    const url = typeof record.url === "string" ? record.url.trim() : "";
    if (!title || !isValidHttpUrl(url)) continue;
    const date =
      typeof record.date === "string" && record.date.trim()
        ? record.date.trim()
        : undefined;
    result.push({ title, url, ...(date ? { date } : {}) });
  }
  return result;
}

export function normalizeAnswerRecord(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (typeof value === "string" && value.trim()) {
      result[key] = value.trim();
    }
  }
  return result;
}

export function sortCandidatesByKana<T extends { kana: string; name: string }>(
  candidates: readonly T[]
): T[] {
  return [...candidates].sort((a, b) => {
    const kanaOrder = JA_COLLATOR.compare(a.kana.trim(), b.kana.trim());
    if (kanaOrder !== 0) return kanaOrder;
    return JA_COLLATOR.compare(a.name.trim(), b.name.trim());
  });
}

export function extractDistinctDistricts<T extends { district: string | null }>(
  candidates: readonly T[],
  preferredOrder: readonly string[] = []
): string[] {
  const seen = new Set<string>();
  for (const candidate of candidates) {
    const district = candidate.district?.trim();
    if (district) seen.add(district);
  }
  const orderMap = new Map(preferredOrder.map((name, index) => [name, index]));
  return [...seen].sort((a, b) => {
    const idxA = orderMap.get(a);
    const idxB = orderMap.get(b);
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return JA_COLLATOR.compare(a, b);
  });
}

export function filterCandidatesByDistrict<
  T extends { district: string | null },
>(candidates: readonly T[], district: string | null): T[] {
  if (!district) return [...candidates];
  return candidates.filter((candidate) => candidate.district?.trim() === district);
}

export function shouldShowElectionOnTop(setting: {
  is_published: boolean;
  show_on_top: boolean;
}): boolean {
  return setting.is_published && setting.show_on_top;
}
