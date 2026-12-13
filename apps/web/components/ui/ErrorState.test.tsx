import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "./Button";
import { ErrorState } from "./ErrorState";

describe("ErrorState", () => {
  it("renders an alert with the default title", () => {
    const html = renderToStaticMarkup(<ErrorState />);
    expect(html).toContain('role="alert"');
    expect(html).toContain("Something went wrong");
  });

  it("renders message and action", () => {
    const html = renderToStaticMarkup(
      <ErrorState title="Could not load" message="Check your connection." action={<Button>Try again</Button>} />,
    );
    expect(html).toContain("Could not load");
    expect(html).toContain("Check your connection.");
    expect(html).toContain("Try again");
  });

  it("renders text as text, not HTML", () => {
    const html = renderToStaticMarkup(<ErrorState message="<a href=x>x</a>" />);
    expect(html).toContain("&lt;a href=x&gt;");
    expect(html).not.toContain("<a ");
  });
});
