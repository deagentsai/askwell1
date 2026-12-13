import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GlassPanel } from "./GlassPanel";

describe("GlassPanel", () => {
  it("renders children with glass token classes", () => {
    const html = renderToStaticMarkup(<GlassPanel>Hello</GlassPanel>);
    expect(html).toContain("Hello");
    expect(html).toContain("bg-glass");
    expect(html).toContain("backdrop-blur-glass");
    expect(html).toContain("shadow-glass");
  });

  it("uses the raised style when asked", () => {
    const html = renderToStaticMarkup(<GlassPanel raised>x</GlassPanel>);
    expect(html).toContain("shadow-raised");
    expect(html).toContain("backdrop-blur-glass-strong");
  });

  it("renders text as text, not HTML", () => {
    const html = renderToStaticMarkup(<GlassPanel>{"<b>bold</b>"}</GlassPanel>);
    expect(html).toContain("&lt;b&gt;bold&lt;/b&gt;");
    expect(html).not.toContain("<b>");
  });
});
