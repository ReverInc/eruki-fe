import { describe, expect, it } from "vitest";
import { isActive } from "./nav.ts";

describe("isActive", () => {
  it("matches home exactly", () => {
    expect(isActive("/", "/")).toBe(true);
    expect(isActive("/seasonal", "/")).toBe(false);
  });

  it("matches a section and its subpaths, not lookalikes", () => {
    expect(isActive("/history", "/history")).toBe(true);
    expect(isActive("/history/saved", "/history")).toBe(true);
    expect(isActive("/historyx", "/history")).toBe(false);
  });
});
