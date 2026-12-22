import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEFAULT_PHOTO_URL } from "@/components/layouts/photo-background";
import { siteConfig } from "@/config/site.config";
import type { BillPickupItem } from "../../shared/utils/build-bill-pickup-items";
import { BillPickupsView } from "./bill-pickups-view";

describe("BillPickupsView", () => {
  it("keeps the pickup heading pink with the photo background", () => {
    const html = renderToStaticMarkup(<BillPickupsView items={[]} />);
    expect(html).toContain("ピックアップ");
    expect(html).toContain("議案一覧");
    expect(html).toContain(encodeURIComponent(DEFAULT_PHOTO_URL));
    expect(html).toContain("from-brand-light to-brand-accent");
    expect(html).toContain('href="/"');
    expect(html).toContain("トップページへ戻る");
  });

  it("links back to /bills in detail mode by default", () => {
    const html = renderToStaticMarkup(
      <BillPickupsView items={[]} detailMode />
    );
    expect(html).toContain('href="/bills"');
    expect(html).toContain("議案一覧へ戻る");
  });

  it("renders featured voices and AI interview button when available", () => {
    const html = renderToStaticMarkup(
      <BillPickupsView
        items={[
          {
            billId: "bill-80",
            title: "テスト議案",
            description: "説明",
            kind: "予算",
            updatedAt: null,
            status: "approved",
            categories: [],
            relatedTopicArticleIds: [],
            relatedTopicTitles: [],
            references: [
              {
                meetingId: 1,
                meetingTitle: "第1回定例会",
                meetingType: "本会議",
                sessionId: 10,
                date: "2026-09-03",
                billNumber: "第80号議案",
                billName: "テスト議案",
                description: "説明",
              },
            ],
            hasInterview: true,
            voices: [
              {
                reportId: "rep-1",
                stance: "agree",
                roleLabel: "県民",
                municipalityConnectionLabel: null,
                summary: "素晴らしい施策だと思います。",
              },
            ],
          },
        ]}
      />
    );
    expect(html).toContain("みんなの生の声");
    expect(html).toContain("素晴らしい施策だと思います。");
    expect(html).toContain('href="/report/rep-1"');
    expect(html).toContain('href="/bills/bill-80/interview"');
    expect(html).toContain(siteConfig.interviewTone.talkButtonLabel);
  });

  it("renders committee reference descriptions only for committee references", () => {
    const item: BillPickupItem = {
      billId: "bill-81",
      title: "高校の新しい学びや介護の人手不足対策を進めるお金の計画（9月）",
      description: "高校教育改革・介護人材確保等",
      kind: "予算",
      updatedAt: null,
      status: "approved",
      categories: ["子育て・教育"],
      relatedTopicArticleIds: [],
      relatedTopicTitles: [],
      references: [
        {
          meetingId: 1,
          meetingTitle: "令和8年第3回定例会",
          meetingType: "本会議",
          sessionId: 10,
          date: "2026-09-24",
          billNumber: "第81号議案",
          billName: "令和8年度大分県一般会計補正予算（第3号）",
          description: "本会議の全体説明",
        },
        {
          meetingId: 6,
          meetingTitle: "福祉保健生活環境委員会",
          meetingType: "委員会",
          sessionId: 34,
          date: "2026-09-16",
          billNumber: "第81号議案",
          billName:
            "令和8年度大分県一般会計補正予算（第3号）（本委員会関係部分）",
          description: "多様な介護の担い手確保対策事業（1,000万円）",
        },
      ],
    };

    const html = renderToStaticMarkup(
      <BillPickupsView items={[item]} detailMode />
    );
    expect(html).toContain("多様な介護の担い手確保対策事業（1,000万円）");
    expect(html).not.toContain("本会議の全体説明");
  });
});
