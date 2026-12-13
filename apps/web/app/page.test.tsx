import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { APP_NAME } from "@askwell/shared";
import Home from "./page";

describe("home page", () => {
  it("shows the app name", () => {
    expect(renderToStaticMarkup(<Home />)).toContain(APP_NAME);
  });
});
