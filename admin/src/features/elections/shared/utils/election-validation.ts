import {
  ELECTION_CANDIDATE_STATUSES,
  ELECTION_CONTACT_STATUSES,
  ELECTION_RESULTS,
  ELECTION_SOCIAL_LINK_TYPES,
  ELECTION_SOURCE_CATEGORIES,
} from "@mirai-gikai/shared/elections/election-constants";
import { isValidHttpUrl } from "@mirai-gikai/shared/elections/election-utils";
import { z } from "zod";

const optionalDateSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v),
    "日付は YYYY-MM-DD 形式で入力してください"
  )
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .refine(
    (v) => v === "" || isValidHttpUrl(v),
    "URLは http:// または https:// で始めてください"
  )
  .transform((v) => (v === "" ? null : v))
  .nullable()
  .optional();

export const issueFieldSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1, "争点キーを入力してください")
    .regex(
      /^[a-z0-9_]+$/,
      "争点キーは半角英小文字・数字・アンダースコアのみ使用できます"
    ),
  label: z.string().trim().min(1, "争点ラベルを入力してください"),
});

export const electionSettingSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z
    .string()
    .trim()
    .min(2, "スラッグを入力してください")
    .regex(
      /^[a-z0-9-]+$/,
      "スラッグは半角英小文字・数字・ハイフンのみ使用できます"
    ),
  title: z.string().trim().min(1, "選挙タイトルを入力してください"),
  is_published: z.boolean(),
  show_on_top: z.boolean(),
  notice_date: optionalDateSchema,
  early_voting_start: optionalDateSchema,
  early_voting_end: optionalDateSchema,
  voting_date: optionalDateSchema,
  policy_note: z.string().trim(),
  issue_fields: z.array(issueFieldSchema).default([]),
});

const sourceCategories = ELECTION_SOURCE_CATEGORIES.map((c) => c.value) as [
  (typeof ELECTION_SOURCE_CATEGORIES)[number]["value"],
  ...(typeof ELECTION_SOURCE_CATEGORIES)[number]["value"][],
];

const electionResultValues = ELECTION_RESULTS.map((r) => r.value) as [
  (typeof ELECTION_RESULTS)[number]["value"],
  ...(typeof ELECTION_RESULTS)[number]["value"][],
];

const socialLinkTypes = ELECTION_SOCIAL_LINK_TYPES.map((item) => item.type) as [
  (typeof ELECTION_SOCIAL_LINK_TYPES)[number]["type"],
  ...(typeof ELECTION_SOCIAL_LINK_TYPES)[number]["type"][],
];

export const socialLinkSchema = z.object({
  type: z.enum(socialLinkTypes),
  url: z
    .string()
    .trim()
    .refine(isValidHttpUrl, "有効なURL（http/https）を入力してください"),
  label: z.string().trim().optional(),
});

export const pressSourceSchema = z.object({
  title: z.string().trim().min(1, "出典タイトルを入力してください"),
  url: z
    .string()
    .trim()
    .refine(isValidHttpUrl, "有効な出典URL（http/https）を入力してください"),
  date: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v),
      "出典日付は YYYY-MM-DD 形式で入力してください"
    )
    .optional(),
});

export const electionCandidateSchema = z.object({
  id: z.string().uuid().optional(),
  election_id: z.string().uuid(),
  election_slug: z.string().trim().min(1),
  district: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  name: z.string().trim().min(1, "氏名を入力してください"),
  kana: z.string().trim().min(1, "ふりがなを入力してください"),
  age: z.union([z.number().int().min(18).max(120), z.null()]).optional(),
  status: z.enum(ELECTION_CANDIDATE_STATUSES),
  party_support: z.string().trim(),
  profile_summary: z.string().trim(),
  policy_tags: z.array(z.string().trim().min(1)),
  avatar_url: optionalHttpUrlSchema,
  social_links: z.array(socialLinkSchema),
  source_category: z.enum(sourceCategories).default("press"),
  gazette_url: optionalHttpUrlSchema,
  gazette_published_at: optionalDateSchema,
  press_summary: z.string().trim(),
  press_sources: z.array(pressSourceSchema),
  is_ai_summarized: z.boolean(),
  issue_answers: z.record(z.string(), z.string()),
  contact_status: z.enum(ELECTION_CONTACT_STATUSES),
  direct_headline: z.string().trim(),
  direct_answers: z.record(z.string(), z.string()),
  answered_at: optionalDateSchema,
  official_url: optionalHttpUrlSchema,
  sns_url: optionalHttpUrlSchema,
  source_note: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional(),
  election_result: z.enum(electionResultValues).default("none"),
  vote_count: z
    .union([
      z
        .number()
        .int("得票数は整数で入力してください")
        .min(0, "得票数は0以上で入力してください"),
      z.null(),
    ])
    .optional(),
  is_published: z.boolean(),
});

export type ElectionSettingInput = z.infer<typeof electionSettingSchema>;
export type ElectionCandidateInput = z.infer<typeof electionCandidateSchema>;
