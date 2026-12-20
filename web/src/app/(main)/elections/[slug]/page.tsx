import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { ElectionSpecialView } from "@/features/elections/client/components/election-special-view";
import {
  findElectionBySlug,
  findElectionFeaturedVoices,
} from "@/features/elections/server/repositories/election-repository";
import { getInterviewConfigByElectionId } from "@/features/interview-config/server/loaders/get-interview-config";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { setting } = await findElectionBySlug(slug);

  if (!setting || !setting.is_published) {
    return {
      title: "選挙特設ページ（準備中）",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: setting.title,
    description: `${setting.title}の立候補予定者情報・争点比較・選挙日程を中立・公平な立場からまとめています。`,
  };
}

export default async function ElectionDetailPage({ params }: Props) {
  const { slug } = await params;
  const { setting, candidates } = await findElectionBySlug(slug);

  if (!setting || !setting.is_published) {
    return (
      <Container className="py-12">
        <div className="mx-auto max-w-xl space-y-4 rounded-2xl border border-mirai-border bg-card p-8 text-center shadow-xs">
          <p className="inline-flex rounded-full bg-mirai-surface px-3 py-1 text-xs font-semibold text-mirai-text-muted">
            準備中
          </p>
          <h1 className="text-xl font-bold text-mirai-text">
            選挙特設ページは現在準備中です
          </h1>
          <p className="text-sm leading-relaxed text-mirai-text-secondary">
            中立性・公平性を確認したうえで順次公開します。公開までしばらくお待ちください。
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-full border border-mirai-border bg-mirai-surface px-5 py-2 text-sm font-semibold text-mirai-text hover:bg-brand-light/30"
            >
              トップページへ戻る
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  const [interviewConfig, featuredVoices] = await Promise.all([
    getInterviewConfigByElectionId(setting.id),
    findElectionFeaturedVoices(setting.id),
  ]);

  return (
    <ElectionSpecialView
      setting={setting}
      candidates={candidates}
      hasInterview={Boolean(interviewConfig)}
      featuredVoices={featuredVoices}
    />
  );
}
