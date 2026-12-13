import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders a primary button by default with type=button", () => {
    const html = renderToStaticMarkup(<Button>Save</Button>);
    expect(html).toContain(">Save</button>");
    expect(html).toContain('type="button"');
    expect(html).toContain("bg-primary");
  });

  it("renders the secondary variant", () => {
    const html = renderToStaticMarkup(<Button variant="secondary">Cancel</Button>);
    expect(html).toContain("Cancel");
    expect(html).toContain("bg-secondary");
    expect(html).not.toContain("bg-primary");
  });

  it("passes through button props", () => {
    const html = renderToStaticMarkup(
      <Button type="submit" disabled className="w-full">
        Go
      </Button>,
    );
    expect(html).toContain('type="submit"');
    expect(html).toContain("disabled");
    expect(html).toContain("w-full");
  });

  it("renders text as text, not HTML", () => {
    const html = renderToStaticMarkup(<Button>{"<img src=x>"}</Button>);
    expect(html).toContain("&lt;img src=x&gt;");
    expect(html).not.toContain("<img");
  });
});
