import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/layouts/container";
import { ElectionCandidateDetailView } from "@/features/elections/client/components/election-candidate-detail-view";
import { findElectionCandidateById } from "@/features/elections/server/repositories/election-repository";

type Props = {
  params: Promise<{ slug: string; id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, id } = await params;
  const { setting, candidate } = await findElectionCandidateById(slug, id);

  if (!setting || !setting.is_published || !candidate) {
    return {
      title: "立候補予定者情報（準備中）",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    title: `${candidate.name} | ${setting.title}`,
    description: `${setting.title} 立候補予定者 ${candidate.name}（${candidate.kana}）のプロフィール・方針・回答情報です。`,
  };
}

export default async function ElectionCandidateDetailPage({ params }: Props) {
  const { slug, id } = await params;
  const { setting, candidate } = await findElectionCandidateById(slug, id);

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
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-mirai-border bg-mirai-surface px-5 py-2 text-sm font-semibold text-mirai-text hover:bg-brand-light/30"
          >
            トップページへ戻る
          </Link>
        </div>
      </Container>
    );
  }

  if (!candidate) {
    notFound();
  }

  return (
    <ElectionCandidateDetailView setting={setting} candidate={candidate} />
  );
}
