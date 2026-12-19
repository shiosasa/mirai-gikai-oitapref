import { ArrowRight, Vote } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { findPublishedElections } from "@/features/elections/server/repositories/election-repository";

export const metadata: Metadata = {
  title: "選挙特設ページ一覧",
  description: "公開中の選挙特設ページ一覧です。",
};

export default async function ElectionsIndexPage() {
  const elections = await findPublishedElections();

  return (
    <Container className="py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="space-y-2 border-l-4 border-brand pl-3">
          <h1 className="text-2xl font-bold text-mirai-text">
            選挙特設ページ一覧
          </h1>
          <p className="text-sm text-mirai-text-secondary">
            現在公開されている選挙の特設ページです。
          </p>
        </header>

        {elections.length === 0 ? (
          <div className="rounded-2xl border border-mirai-border bg-card p-8 text-center text-sm text-mirai-text-secondary">
            現在公開されている選挙特設ページはありません。
          </div>
        ) : (
          <ul className="space-y-3">
            {elections.map((election) => (
              <li key={election.id}>
                <Link
                  href={`/elections/${election.slug}`}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-mirai-border bg-card p-5 transition-colors hover:border-primary hover:bg-brand-light/20"
                >
                  <div className="flex items-center gap-3">
                    <Vote aria-hidden="true" className="size-5 text-brand" />
                    <div>
                      <p className="font-bold text-mirai-text">
                        {election.title}
                      </p>
                      {election.voting_date && (
                        <p className="text-xs text-mirai-text-muted">
                          投開票日：{election.voting_date}
                        </p>
                      )}
                    </div>
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-primary"
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Container>
  );
}
