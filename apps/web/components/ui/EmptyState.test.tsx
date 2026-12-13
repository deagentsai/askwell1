import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";

describe("EmptyState", () => {
  it("renders title, description and action", () => {
    const html = renderToStaticMarkup(
      <EmptyState
        title="No conversations yet"
        description="They show up here."
        action={<Button>Install</Button>}
      />,
    );
    expect(html).toContain("No conversations yet");
    expect(html).toContain("They show up here.");
    expect(html).toContain("Install");
  });

  it("renders text as text, not HTML", () => {
    const html = renderToStaticMarkup(<EmptyState title="<script>x</script>" />);
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
  });
});
