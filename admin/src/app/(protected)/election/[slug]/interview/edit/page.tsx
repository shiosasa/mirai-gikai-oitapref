import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  findAllElectionSettings,
  findElectionInterviewConfigByElectionId,
  upsertElectionInterviewStatus,
} from "@/features/elections/server/repositories/election-repository";
import { InterviewConfigForm } from "@/features/interview-config/client/components/interview-config-form";
import { InterviewQuestionList } from "@/features/interview-config/client/components/interview-question-list";
import { getInterviewConfigById } from "@/features/interview-config/server/loaders/get-interview-config";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function AdminElectionInterviewEditPage({
  params,
}: Props) {
  const { slug } = await params;
  const settings = await findAllElectionSettings();
  const setting = settings.find((s) => s.slug === slug);

  if (!setting) {
    notFound();
  }

  let interviewConfigMeta = await findElectionInterviewConfigByElectionId(
    setting.id
  );
  if (!interviewConfigMeta) {
    interviewConfigMeta = await upsertElectionInterviewStatus(
      setting.id,
      setting.title,
      false
    );
  }

  const [config, questions] = await Promise.all([
    getInterviewConfigById(interviewConfigMeta.id),
    getInterviewQuestions(interviewConfigMeta.id),
  ]);

  if (!config) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-4xl space-y-6 py-8">
      <div>
        <Link
          href="/elections"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          選挙特設ページ管理に戻る
        </Link>
        <h1 className="mt-2 text-2xl font-bold">
          {setting.title}：AIインタビュー内容の編集
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          質問文・クイックリプライ選択肢・AIへの指示（知識ソース）・テーマ・予定時間を編集できます。
        </p>
      </div>

      <InterviewConfigForm billId={null} config={config} />

      <InterviewQuestionList
        interviewConfigId={config.id}
        questions={questions}
      />
    </div>
  );
}
