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

export const ELECTION_RESULTS = [
  { value: "none", label: "設定なし（開票前・結果非表示）", badgeLabel: null },
  { value: "projected", label: "当確", badgeLabel: "当確" },
  { value: "elected", label: "当選", badgeLabel: "当選" },
  { value: "uncontested", label: "無投票当選", badgeLabel: "無投票当選" },
] as const;
export type ElectionResult = (typeof ELECTION_RESULTS)[number]["value"];
export type ElectionCandidateTerm = "立候補予定者" | "立候補者";

export const ELECTION_SOURCE_CATEGORIES = [
  {
    value: "press",
    label: "報道・会見ベース",
    aiLabel: "報道・会見をもとにAIで整理",
    plainLabel: "報道・会見情報",
  },
  {
    value: "gazette",
    label: "選挙公報ベース",
    aiLabel: "選挙公報（公式）をもとにAIで整理",
    plainLabel: "選挙公報（公式）情報",
  },
  {
    value: "hybrid",
    label: "併用（公報優先）",
    aiLabel: "選挙公報・報道をもとにAIで整理",
    plainLabel: "選挙公報・報道情報",
  },
] as const;

export type ElectionSourceCategory =
  (typeof ELECTION_SOURCE_CATEGORIES)[number]["value"];

export type ElectionIssueField = {
  key: string;
  label: string;
};

export const DEFAULT_ELECTION_ISSUE_FIELDS: readonly ElectionIssueField[] = [
  { key: "childcare_education", label: "子育て・教育" },
  { key: "medical_welfare", label: "医療・福祉" },
  { key: "industry_tourism", label: "産業・農林水産・観光" },
  { key: "infrastructure_disaster", label: "交通・防災・県土整備" },
] as const;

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

export const DEFAULT_ELECTION_POLICY_NOTE = [
  "・本ページは特定の立候補予定者・政党等の支持や不支持を目的とせず、有権者の判断材料となる事実情報を中立かつ公平に整理して掲載します。",
  "・立候補予定者は公職選挙法上の立候補表明に関する報道や公式発表等をもとに掲載し、並び順は全員「ふりがな五十音順」で固定しています。",
  "・報道・会見情報の収集や要約、公式ホームページ・SNS・選挙ドットコム等のリンク調査は、全予定者に対して同一の条件・統一ルールのもとでAIが調査し、管理者が確認したうえで掲載しています。",
  "・各予定者の情報枠・表示項目・似顔絵サイズは全員同一規格（似顔絵未設定時は共通の「似顔絵作成中」表示）とし、主観的な評価や優劣を示す表現は一切行いません。",
  "・「報道・会見をもとにAIで整理した情報」は、原則として複数メディアで共通して報じられた事実・発言のみを抽出して出典リンクを併記し、推測による補完は行いません（未発表の項目は「未公表（報道時点）」等と記載）。",
  "・「本人・事務所の回答情報」は、直接取材や共通アンケートで得られた回答を原文のまま掲載し、AIによる報道整理とは明確に区別して表示します。",
  "・記載内容は確認日および出典に基づき随時更新します。誤りや最新情報、公式リンク・ご回答の提供は「となりの政治」しおぱんまでお知らせください。",
].join("\n");
