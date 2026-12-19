import { ELECTION_ISSUE_KEYS } from "@mirai-gikai/shared/elections/election-constants";
import { generateObject } from "ai";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { AI_MODELS } from "@/lib/ai/models";

const requestSchema = z.object({
  candidateName: z.string().trim().min(1, "候補者名が必要です"),
  district: z.string().trim().optional(),
  pressText: z.string().trim().min(1, "会見・報道テキストを入力してください"),
  sourceUrls: z.array(z.string().trim()).optional(),
});

const draftResponseSchema = z.object({
  profile_summary: z
    .string()
    .describe("主な経歴を事実ベースで3行程度に整理したテキスト"),
  policy_tags: z
    .array(z.string())
    .describe("主な主張を表す短いキーワード3〜5個"),
  press_summary: z
    .string()
    .describe("出馬会見・報道をもとにした中立的・事実ベースの要約"),
  issue_answers: z.object({
    childcare_education: z.string(),
    medical_welfare: z.string(),
    industry_tourism: z.string(),
    infrastructure_disaster: z.string(),
    governance_dx: z.string(),
  }),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
  } catch {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues.map((i) => i.message).join("、") },
      { status: 400 }
    );
  }

  const { candidateName, district, pressText, sourceUrls } = parsed.data;
  const issueDescriptions = ELECTION_ISSUE_KEYS.map(
    (item) => `- ${item.key}（${item.label}）: ${item.description}`
  ).join("\n");

  try {
    const { object } = await generateObject({
      model: AI_MODELS.gpt4_1_mini,
      schema: draftResponseSchema,
      system: [
        "あなたは中立・公平な選挙情報サイトの編集補助AIです。",
        "入力された会見テキスト・報道情報のみを根拠として、事実ベースでフラットに整理してください。",
        "主観的な評価・応援・批判・推測は一切含めないでください。",
        '確認できない争点分野については推測せず、空文字列 "" を返してください。',
        "日本語の正しい漢字のみを使用し、中国語簡体字・繁体字を混入させないでください。",
      ].join("\n"),
      prompt: [
        `立候補予定者名: ${candidateName}`,
        district ? `選挙区: ${district}` : "",
        sourceUrls && sourceUrls.length > 0
          ? `出典URL:\n${sourceUrls.join("\n")}`
          : "",
        `争点キー定義:\n${issueDescriptions}`,
        `会見・報道テキスト:\n${pressText}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    });

    return Response.json({ draft: object });
  } catch (error) {
    console.error("Election summarize-draft error:", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "AI要約下書きの生成に失敗しました",
      },
      { status: 500 }
    );
  }
}
