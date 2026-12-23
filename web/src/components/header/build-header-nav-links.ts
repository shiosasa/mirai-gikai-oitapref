export type HeaderNavLink = {
  href: string;
  label: string;
};

export type BuildHeaderNavLinksOptions = {
  showQuestions: boolean;
  showTopics: boolean;
  showCommittees: boolean;
  showPoliticians?: boolean;
  showBudgetNavi?: boolean;
  committeesLabel?: string;
  mayorLabel: string;
};

/**
 * ヘッダーのハンバーガーメニューに表示する目次リンクを組み立てる。
 * トップページで非表示になる項目（公開データがない項目）は目次からも除外する。
 */
export function buildHeaderNavLinks({
  showQuestions,
  showTopics,
  showCommittees,
  showPoliticians = true,
  showBudgetNavi = true,
  committeesLabel = "本会議・委員会",
  mayorLabel,
}: BuildHeaderNavLinksOptions): HeaderNavLink[] {
  const links: HeaderNavLink[] = [{ href: "/", label: "トップページ" }];

  if (showQuestions) {
    links.push({ href: "/general-questions", label: "一般質問" });
  }
  if (showTopics) {
    links.push({ href: "/topics", label: "トピックス" });
  }
  if (showCommittees) {
    links.push({ href: "/committees", label: committeesLabel });
  }

  if (showPoliticians) {
    links.push({ href: "/politicians", label: `${mayorLabel}・議員紹介` });
  }
  if (showBudgetNavi) {
    links.push({ href: "/budget-navi", label: "予算ナビ" });
  }

  return links;
}
