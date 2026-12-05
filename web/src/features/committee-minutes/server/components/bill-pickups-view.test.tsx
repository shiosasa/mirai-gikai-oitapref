import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEFAULT_PHOTO_URL } from "@/components/layouts/photo-background";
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
});
