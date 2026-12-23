import type { Metadata } from "next";
import { BudgetNaviView } from "@/features/budget-navi/server/components/budget-navi-view";

export const metadata: Metadata = {
  title: "予算ナビ",
};

export default function BudgetNaviPage() {
  return <BudgetNaviView />;
}
