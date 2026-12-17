import { describe, expect, it } from "vitest";
import { metadata } from "../app/layout";

describe("booking layout metadata", () => {
  it("starts the tab title with the app name, then Rezerwo", () => {
    expect(metadata.title).toBe("Rezerwacja sal · Rezerwo");
  });

  it("keeps the page description unchanged", () => {
    expect(metadata.description).toBe("Rezerwacja sal w biurach w Warszawie i Lizbonie");
  });
});
