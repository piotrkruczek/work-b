import { describe, expect, it } from "vitest";
import { metadata } from "../app/layout";

describe("admin layout metadata", () => {
  it("starts the tab title with the panel name, then Rezerwo", () => {
    expect(metadata.title).toBe("Panel managera · Rezerwo");
  });

  it("keeps the page description unchanged", () => {
    expect(metadata.description).toBe("Sale i rezerwacje biura");
  });
});
