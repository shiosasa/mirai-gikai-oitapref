import { ElectionManagerClient } from "@/features/elections/client/components/election-manager-client";
import {
  findAllElectionSettings,
  findCandidatesByElectionId,
  findElectionInterviewConfigByElectionId,
} from "@/features/elections/server/repositories/election-repository";

export const dynamic = "force-dynamic";

export default async function AdminElectionsPage() {
  const settings = await findAllElectionSettings();
  const [initialCandidates, initialInterviewConfig] = settings[0]
    ? await Promise.all([
        findCandidatesByElectionId(settings[0].id),
        findElectionInterviewConfigByElectionId(settings[0].id),
      ])
    : [[], null];

  return (
    <div className="container mx-auto max-w-6xl space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-bold">選挙特設ページ管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          知事選挙・県議会議員選挙などの特設ページ公開設定、トップページ導線、立候補予定者情報（AI要約・本人回答）を管理します。
        </p>
      </div>
      <ElectionManagerClient
        initialSettings={settings}
        initialCandidates={initialCandidates}
        initialInterviewConfig={initialInterviewConfig}
      />
    </div>
  );
}
