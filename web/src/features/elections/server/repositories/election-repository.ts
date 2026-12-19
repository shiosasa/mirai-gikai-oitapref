import "server-only";
import {
  normalizeAnswerRecord,
  normalizeCandidateStatus,
  normalizeContactStatus,
  normalizePressSources,
  normalizeSocialLinks,
  shouldShowElectionOnTop,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/elections/election-utils";
import { createAdminClient } from "@mirai-gikai/supabase";
import { unstable_cache } from "next/cache";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type {
  ElectionCandidate,
  ElectionSetting,
} from "../../shared/types/election";

function mapCandidateRow(row: Record<string, unknown>): ElectionCandidate {
  return {
    id: String(row.id),
    election_id: String(row.election_id),
    election_slug: String(row.election_slug),
    district: typeof row.district === "string" ? row.district : null,
    name: String(row.name ?? ""),
    kana: String(row.kana ?? ""),
    age: typeof row.age === "number" ? row.age : null,
    status: normalizeCandidateStatus(row.status),
    party_support: String(row.party_support ?? ""),
    profile_summary: String(row.profile_summary ?? ""),
    policy_tags: Array.isArray(row.policy_tags)
      ? row.policy_tags.filter((v): v is string => typeof v === "string")
      : [],
    avatar_url: typeof row.avatar_url === "string" ? row.avatar_url : null,
    social_links: normalizeSocialLinks(row.social_links),
    press_summary: String(row.press_summary ?? ""),
    press_sources: normalizePressSources(row.press_sources),
    is_ai_summarized: Boolean(row.is_ai_summarized),
    issue_answers: normalizeAnswerRecord(row.issue_answers),
    contact_status: normalizeContactStatus(row.contact_status),
    direct_headline: String(row.direct_headline ?? ""),
    direct_answers: normalizeAnswerRecord(row.direct_answers),
    answered_at: typeof row.answered_at === "string" ? row.answered_at : null,
    is_published: Boolean(row.is_published),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

export const findTopBannerElections = unstable_cache(
  async (): Promise<ElectionSetting[]> => {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("election_settings")
      .select("*")
      .eq("is_published", true)
      .eq("show_on_top", true)
      .order("voting_date", { ascending: true, nullsFirst: false });

    if (error) {
      console.error("Failed to fetch top banner elections:", error);
      return [];
    }

    return (data ?? []).filter((item) => shouldShowElectionOnTop(item));
  },
  ["top-banner-elections"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.ELECTIONS, CACHE_TAGS.HOMEPAGE],
  }
);

export const findPublishedElections = unstable_cache(
  async (): Promise<ElectionSetting[]> => {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("election_settings")
      .select("*")
      .eq("is_published", true)
      .order("voting_date", { ascending: true, nullsFirst: false });

    if (error) {
      console.error("Failed to fetch published elections:", error);
      return [];
    }

    return data ?? [];
  },
  ["published-elections"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.ELECTIONS],
  }
);

export const findElectionBySlug = unstable_cache(
  async (
    slug: string
  ): Promise<{
    setting: ElectionSetting | null;
    candidates: ElectionCandidate[];
  }> => {
    const supabase = createAdminClient();
    const { data: setting, error: settingError } = await supabase
      .from("election_settings")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (settingError) {
      console.error("Failed to fetch election setting:", settingError);
      return { setting: null, candidates: [] };
    }

    if (!setting || !setting.is_published) {
      return { setting: setting ?? null, candidates: [] };
    }

    const { data: candidateRows, error: candidateError } = await supabase
      .from("election_candidates")
      .select("*")
      .eq("election_id", setting.id)
      .eq("is_published", true);

    if (candidateError) {
      console.error("Failed to fetch election candidates:", candidateError);
      return { setting, candidates: [] };
    }

    const candidates = sortCandidatesByKana(
      (candidateRows ?? []).map((row) =>
        mapCandidateRow(row as unknown as Record<string, unknown>)
      )
    );

    return { setting, candidates };
  },
  ["election-by-slug"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.ELECTIONS],
  }
);
