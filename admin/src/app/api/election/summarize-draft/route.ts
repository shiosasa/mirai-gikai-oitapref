import { DEFAULT_ELECTION_ISSUE_FIELDS } from "@mirai-gikai/shared/elections/election-constants";
import { resolveEffectiveIssueFields } from "@mirai-gikai/shared/elections/election-utils";
import { generateObject } from "ai";
import { z } from "zod";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { AI_MODELS } from "@/lib/ai/models";

const requestSchema = z.object({
  candidateName: z.string().trim().min(1, "候補者名が必要です"),
  district: z.string().trim().optional(),
  pressText: z
    .string()
    .trim()
    .min(1, "会見・報道・公報テキストを入力してください"),
  sourceUrls: z.array(z.string().trim()).optional(),
  issueFields: z
    .array(
      z.object({
        key: z.string().trim().min(1),
        label: z.string().trim().min(1),
      })
    )
    .optional(),
});

const draftResponseSchema = z.object({
  profile_summary: z
    .string()
    .describe("主な経歴を事実ベースで3行程度に整理したテキスト"),
  policy_tags: z
    .array(z.string())
    .describe("主な主張を表す短いキーワード2〜4個"),
  press_summary: z
    .string()
    .describe("出馬会見・報道・選挙公報をもとにした中立的・事実ベースの要約"),
  issue_answers: z
    .array(
      z.object({
        key: z.string(),
        answer: z.string(),
      })
    )
    .describe("指定された争点キーごとの主張要約（確認できない分野は空文字）"),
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

  const { candidateName, district, pressText, sourceUrls, issueFields } =
    parsed.data;
  const effectiveIssues = resolveEffectiveIssueFields(
    issueFields && issueFields.length > 0
      ? issueFields
      : DEFAULT_ELECTION_ISSUE_FIELDS
  );
  const issueDescriptions = effectiveIssues
    .map((item) => `- ${item.key}: ${item.label}`)
    .join("\n");

  try {
    const { object } = await generateObject({
      model: AI_MODELS.gpt4_1_mini,
      schema: draftResponseSchema,
      system: [
        "あなたは中立・公平な選挙情報サイトの編集補助AIです。",
        "入力された会見・報道・選挙公報テキストのみを根拠として、事実ベースでフラットに整理してください。",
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
        `争点キー一覧（すべて issue_answers 配列に含めてください）:\n${issueDescriptions}`,
        `会見・報道・選挙公報テキスト:\n${pressText}`,
      ]
        .filter(Boolean)
        .join("\n\n"),
    });

    const issueAnswersRecord: Record<string, string> = {};
    for (const item of object.issue_answers) {
      if (item.key && item.answer.trim()) {
        issueAnswersRecord[item.key] = item.answer.trim();
      }
    }

    return Response.json({
      draft: {
        profile_summary: object.profile_summary,
        policy_tags: object.policy_tags,
        press_summary: object.press_summary,
        issue_answers: issueAnswersRecord,
      },
    });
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
