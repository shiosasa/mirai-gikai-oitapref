export const ELECTION_CANDIDATE_STATUSES = ["現職", "新人", "元職"] as const;
export type ElectionCandidateStatus =
  (typeof ELECTION_CANDIDATE_STATUSES)[number];

export const ELECTION_CONTACT_STATUSES = [
  "未依頼",
  "依頼中",
  "回答済",
  "回答辞退",
] as const;
export type ElectionContactStatus =
  (typeof ELECTION_CONTACT_STATUSES)[number];

export const ELECTION_SOCIAL_LINK_TYPES = [
  { type: "official", label: "公式サイト" },
  { type: "x", label: "X" },
  { type: "instagram", label: "Instagram" },
  { type: "youtube", label: "YouTube" },
  { type: "facebook", label: "Facebook" },
  { type: "line", label: "LINE公式" },
  { type: "tiktok", label: "TikTok" },
  { type: "note", label: "note" },
  { type: "senkyo", label: "選挙ドットコム" },
] as const;

export type ElectionSocialLinkType =
  (typeof ELECTION_SOCIAL_LINK_TYPES)[number]["type"];

export const ELECTION_ISSUE_KEYS = [
  {
    key: "childcare_education",
    label: "子育て・教育",
    description: "少子化対策、子育て支援、学校教育・教員確保など",
  },
  {
    key: "medical_welfare",
    label: "医療・福祉",
    description: "地域医療、介護・障がい福祉、高齢者支援など",
  },
  {
    key: "industry_tourism",
    label: "産業・農林水産・観光",
    description: "中小企業支援、賃上げ、農林水産業、観光振興など",
  },
  {
    key: "infrastructure_disaster",
    label: "交通・防災・県土整備",
    description: "地域交通、広域インフラ、地震・水害などの防災対策",
  },
  {
    key: "governance_dx",
    label: "行財政・DX",
    description: "財政運営、行政デジタル化、情報公開・県政改革など",
  },
] as const;

export type ElectionIssueKey = (typeof ELECTION_ISSUE_KEYS)[number]["key"];

export const ELECTION_DIRECT_QUESTIONS = [
  {
    key: "priority_policy",
    label: "最も力を入れたい政策と、その理由",
  },
  {
    key: "daily_life_issue",
    label: "暮らしや物価・地域経済の課題にどう取り組みますか",
  },
  {
    key: "future_vision",
    label: "4年後、どのような地域を目指しますか",
  },
] as const;

export type ElectionDirectQuestionKey =
  (typeof ELECTION_DIRECT_QUESTIONS)[number]["key"];

export const OITA_PREF_DISTRICTS = [
  "大分市",
  "別府市",
  "中津市",
  "日田市",
  "佐伯市",
  "臼杵市",
  "津久見市",
  "竹田市",
  "豊後高田市",
  "杵築市",
  "宇佐市",
  "豊後大野市",
  "由布市",
  "国東市・姫島村",
  "日出町",
  "九重町・玖珠町",
] as const;

export const DEFAULT_ELECTION_POLICY_NOTE =
  "中立性・公平性を最優先し、すべての立候補予定者をふりがな五十音順・同一項目で掲載しています。出馬会見や報道をAIで整理した情報（出典リンク付き）と、本人・事務所へのアンケート回答（回答ステータス付き）を明確に分けて記載しています。似顔絵が未登録の場合は共通の「似顔絵作成中」表示となります。";
