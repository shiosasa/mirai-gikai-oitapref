import "server-only";
import {
  isValidHttpUrl,
  normalizeAnswerRecord,
  normalizeCandidateStatus,
  normalizeContactStatus,
  normalizeElectionResult,
  normalizeIssueFields,
  normalizePressSources,
  normalizeSocialLinks,
  normalizeSourceCategory,
  normalizeVoteCount,
  shouldShowElectionOnTop,
  sortCandidatesByKana,
} from "@mirai-gikai/shared/elections/election-utils";
import type { MunicipalityConnection } from "@mirai-gikai/shared/interview/municipality-connection";
import { getMunicipalityConnectionLabel } from "@mirai-gikai/shared/interview/municipality-connection";
import { createAdminClient } from "@mirai-gikai/supabase";
import { unstable_cache } from "next/cache";
import { formatRoleLabel } from "@/features/interview-report/shared/constants";
import { CACHE_TAGS } from "@/lib/cache-tags";
import type {
  ElectionCandidate,
  ElectionFeaturedVoice,
  ElectionSetting,
} from "../../shared/types/election";

function mapSettingRow(row: Record<string, unknown>): ElectionSetting {
  return {
    id: String(row.id),
    slug: String(row.slug ?? ""),
    title: String(row.title ?? ""),
    is_published: Boolean(row.is_published),
    show_on_top: Boolean(row.show_on_top),
    notice_date: typeof row.notice_date === "string" ? row.notice_date : null,
    early_voting_start:
      typeof row.early_voting_start === "string"
        ? row.early_voting_start
        : null,
    early_voting_end:
      typeof row.early_voting_end === "string" ? row.early_voting_end : null,
    voting_date: typeof row.voting_date === "string" ? row.voting_date : null,
    policy_note: String(row.policy_note ?? ""),
    issue_fields: normalizeIssueFields(row.issue_fields),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function mapCandidateRow(row: Record<string, unknown>): ElectionCandidate {
  const gazetteRaw = typeof row.gazette_url === "string" ? row.gazette_url : "";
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
    source_category: normalizeSourceCategory(row.source_category),
    gazette_url: isValidHttpUrl(gazetteRaw) ? gazetteRaw.trim() : null,
    gazette_published_at:
      typeof row.gazette_published_at === "string"
        ? row.gazette_published_at
        : null,
    press_summary: String(row.press_summary ?? ""),
    press_sources: normalizePressSources(row.press_sources),
    is_ai_summarized: Boolean(row.is_ai_summarized),
    issue_answers: normalizeAnswerRecord(row.issue_answers),
    contact_status: normalizeContactStatus(row.contact_status),
    direct_headline: String(row.direct_headline ?? ""),
    direct_answers: normalizeAnswerRecord(row.direct_answers),
    answered_at: typeof row.answered_at === "string" ? row.answered_at : null,
    official_url:
      typeof row.official_url === "string" ? row.official_url : null,
    sns_url: typeof row.sns_url === "string" ? row.sns_url : null,
    source_note: typeof row.source_note === "string" ? row.source_note : null,
    election_result: normalizeElectionResult(row.election_result),
    vote_count: normalizeVoteCount(row.vote_count),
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

    return (data ?? [])
      .map((row) => mapSettingRow(row as unknown as Record<string, unknown>))
      .filter((item) => shouldShowElectionOnTop(item));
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

    return (data ?? []).map((row) =>
      mapSettingRow(row as unknown as Record<string, unknown>)
    );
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
    const { data: settingRow, error: settingError } = await supabase
      .from("election_settings")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (settingError) {
      console.error("Failed to fetch election setting:", settingError);
      return { setting: null, candidates: [] };
    }

    if (!settingRow) {
      return { setting: null, candidates: [] };
    }

    const setting = mapSettingRow(
      settingRow as unknown as Record<string, unknown>
    );
    if (!setting.is_published) {
      return { setting, candidates: [] };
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

export const findElectionCandidateById = unstable_cache(
  async (
    slug: string,
    candidateId: string
  ): Promise<{
    setting: ElectionSetting | null;
    candidate: ElectionCandidate | null;
  }> => {
    const supabase = createAdminClient();
    const { data: settingRow, error: settingError } = await supabase
      .from("election_settings")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (settingError || !settingRow) {
      return { setting: null, candidate: null };
    }

    const setting = mapSettingRow(
      settingRow as unknown as Record<string, unknown>
    );
    if (!setting.is_published) {
      return { setting, candidate: null };
    }

    const { data: candidateRow, error: candidateError } = await supabase
      .from("election_candidates")
      .select("*")
      .eq("id", candidateId)
      .eq("election_id", setting.id)
      .eq("is_published", true)
      .maybeSingle();

    if (candidateError || !candidateRow) {
      return { setting, candidate: null };
    }

    return {
      setting,
      candidate: mapCandidateRow(
        candidateRow as unknown as Record<string, unknown>
      ),
    };
  },
  ["election-candidate-by-id"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.ELECTIONS],
  }
);

export const findElectionFeaturedVoices = unstable_cache(
  async (electionId: string): Promise<ElectionFeaturedVoice[]> => {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("interview_report")
      .select(
        "id, stance, role, role_title, municipality_connection, summary, topic_voice_featured_at, interview_sessions!inner(interview_configs!inner(election_id))"
      )
      .eq("is_public_by_admin", true)
      .eq("is_public_by_user", true)
      .not("topic_voice_featured_at", "is", null)
      .eq("interview_sessions.interview_configs.election_id", electionId)
      .order("topic_voice_featured_at", { ascending: true });

    if (error) {
      console.error("Failed to fetch election featured voices:", error);
      return [];
    }

    return (data ?? []).flatMap((row): ElectionFeaturedVoice[] => {
      const summary = typeof row.summary === "string" ? row.summary.trim() : "";
      if (!summary) return [];
      return [
        {
          reportId: String(row.id),
          municipalityConnectionLabel: getMunicipalityConnectionLabel(
            (row.municipality_connection as MunicipalityConnection | null) ??
              null
          ),
          stance: row.stance ?? null,
          roleLabel: row.role_title || formatRoleLabel(row.role),
          summary,
        },
      ];
    });
  },
  ["election-featured-voices"],
  {
    revalidate: 300,
    tags: [CACHE_TAGS.ELECTIONS, CACHE_TAGS.INTERVIEW_CONFIGS],
  }
);
