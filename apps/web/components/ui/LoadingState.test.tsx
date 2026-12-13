import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LoadingState } from "./LoadingState";

describe("LoadingState", () => {
  it("renders a status with the default label", () => {
    const html = renderToStaticMarkup(<LoadingState />);
    expect(html).toContain('role="status"');
    expect(html).toContain("Loading…");
  });

  it("renders a custom label as text, not HTML", () => {
    const html = renderToStaticMarkup(<LoadingState label="<i>Loading bots</i>" />);
    expect(html).toContain("&lt;i&gt;Loading bots&lt;/i&gt;");
    expect(html).not.toContain("<i>");
  });
});
