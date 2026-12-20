import { notFound } from "next/navigation";
import { ElectionReportsClient } from "@/features/elections/client/components/election-reports-client";
import { findElectionReportsBySlug } from "@/features/elections/server/repositories/election-repository";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function AdminElectionReportsPage({ params }: Props) {
  const { slug } = await params;
  const { setting, reports } = await findElectionReportsBySlug(slug);

  if (!setting) {
    notFound();
  }

  return (
    <div className="container mx-auto max-w-6xl py-8">
      <ElectionReportsClient setting={setting} initialReports={reports} />
    </div>
  );
}
