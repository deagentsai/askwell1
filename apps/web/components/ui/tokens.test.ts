import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { APP_NAME } from "@askwell/shared";

const css = readFileSync(join(__dirname, "../../app/globals.css"), "utf8");

function tokensIn(selector: string): Set<string> {
  const start = css.indexOf(`${selector} {`);
  expect(start).toBeGreaterThanOrEqual(0);
  const block = css.slice(start, css.indexOf("}", start));
  return new Set(block.match(/--aw-[\w-]+(?=:)/g) ?? []);
}

describe("design tokens", () => {
  it("defines the same token set for light and dark themes", () => {
    const light = tokensIn('[data-theme="light"]');
    const dark = tokensIn('[data-theme="dark"]');
    expect(light.size).toBeGreaterThan(0);
    expect([...dark].sort()).toEqual([...light].sort());
  });

  it("maps every themed token to a Tailwind theme variable", () => {
    for (const token of tokensIn('[data-theme="light"]')) {
      expect(css).toContain(`var(${token})`);
    }
  });

  it("defines radius, blur and shadow tokens", () => {
    expect(css).toMatch(/--radius-panel:/);
    expect(css).toMatch(/--radius-control:/);
    expect(css).toMatch(/--blur-glass:/);
    expect(css).toMatch(/--shadow-glass:/);
  });
});

describe("ui kit", () => {
  it("never hardcodes the app name", () => {
    const files = readdirSync(__dirname).filter((f) => /\.tsx?$/.test(f) && !f.includes(".test."));
    for (const file of files) {
      expect(readFileSync(join(__dirname, file), "utf8")).not.toContain(APP_NAME);
    }
  });
});
