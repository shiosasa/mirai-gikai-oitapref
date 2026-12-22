import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MinutesDetailSection } from "./minutes-detail-section";

describe("MinutesDetailSection", () => {
  it("PDFモードのときは公式PDFリンクのみを表示し、本文を表示しない", () => {
    const html = renderToStaticMarkup(
      <MinutesDetailSection
        content="この本文は表示されない"
        minutesDisplayMode="pdf"
        minutesPdfUrl="https://www.pref.oita.jp/minutes.pdf"
      />
    );
    expect(html).toContain('href="https://www.pref.oita.jp/minutes.pdf"');
    expect(html).toContain("公式PDFを開く");
    expect(html).not.toContain("この本文は表示されない");
  });

  it("両方モードのときは公式PDFリンクと本文の両方を表示する", () => {
    const html = renderToStaticMarkup(
      <MinutesDetailSection
        content="議事録の本文です。"
        minutesDisplayMode="both"
        minutesPdfUrl="https://www.pref.oita.jp/minutes.pdf"
      />
    );
    expect(html).toContain('href="https://www.pref.oita.jp/minutes.pdf"');
    expect(html).toContain("議事録の本文です。");
  });

  it("不正なURLスキームは無視してリンクを出さない", () => {
    const html = renderToStaticMarkup(
      <MinutesDetailSection
        content={null}
        minutesDisplayMode="pdf"
        minutesPdfUrl="javascript:alert(1)"
      />
    );
    expect(html).toBe("");
  });
});
