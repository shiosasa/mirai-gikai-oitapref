import type {
  ElectionCandidateStatus,
  ElectionContactStatus,
  ElectionIssueField,
  ElectionResult,
  ElectionSourceCategory,
} from "@mirai-gikai/shared/elections/election-constants";
import type {
  ElectionPressSource,
  ElectionSocialLink,
} from "@mirai-gikai/shared/elections/election-utils";

export type AdminElectionSetting = {
  id: string;
  slug: string;
  title: string;
  is_published: boolean;
  show_on_top: boolean;
  notice_date: string | null;
  early_voting_start: string | null;
  early_voting_end: string | null;
  voting_date: string | null;
  policy_note: string;
  issue_fields: ElectionIssueField[];
  created_at: string;
  updated_at: string;
};

export type AdminElectionCandidate = {
  id: string;
  election_id: string;
  election_slug: string;
  district: string | null;
  name: string;
  kana: string;
  age: number | null;
  status: ElectionCandidateStatus;
  party_support: string;
  profile_summary: string;
  policy_tags: string[];
  avatar_url: string | null;
  social_links: ElectionSocialLink[];
  source_category: ElectionSourceCategory;
  gazette_url: string | null;
  gazette_published_at: string | null;
  press_summary: string;
  press_sources: ElectionPressSource[];
  is_ai_summarized: boolean;
  issue_answers: Record<string, string>;
  contact_status: ElectionContactStatus;
  direct_headline: string;
  direct_answers: Record<string, string>;
  answered_at: string | null;
  official_url: string | null;
  sns_url: string | null;
  source_note: string | null;
  election_result: ElectionResult;
  vote_count: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type AdminElectionInterviewConfig = {
  id: string;
  election_id: string;
  status: "public" | "closed";
  mode: "bulk" | "loop";
};

export type AdminElectionReportItem = {
  reportId: string;
  sessionId: string;
  startedAt: string;
  completedAt: string | null;
  nickname: string | null;
  summary: string | null;
  stance: string | null;
  role: string | null;
  roleTitle: string | null;
  municipalityConnection: string | null;
  isPublicByUser: boolean;
  isPublicByAdmin: boolean;
  featuredAt: string | null;
  messages: Array<{
    id: string;
    role: "assistant" | "user";
    content: string;
    createdAt: string;
  }>;
};
