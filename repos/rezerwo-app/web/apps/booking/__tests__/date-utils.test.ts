import { describe, expect, it } from "vitest";
import { formatBookingRange, formatBookingSlot, formatBookingTime, toOfficeDate } from "@rezerwo/date-utils";
describe("booking date utilities", () => {
  it("formats a booking time and range", () => {
    expect(formatBookingTime("2026-01-15T13:00:00.000Z")).toMatch(/13:00|14:00/);
    expect(formatBookingRange("2026-01-15T13:00:00.000Z", "2026-01-15T14:30:00.000Z")).toMatch(/13:00|14:00/);
  });
  it("converts a timestamp to the office calendar date", () => { expect(toOfficeDate("2026-01-15T23:30:00.000Z", "Europe/Warsaw")).toBe("2026-01-16"); });
});

describe("formatBookingSlot", () => {
  it("formats the day and hours in the Warsaw office time zone", () => {
    expect(formatBookingSlot("2026-12-18T09:00:00Z", "2026-12-18T10:00:00Z", "Europe/Warsaw")).toBe("18 gru, 10:00–11:00");
  });
  it("formats the same instant in the Lisbon office time zone", () => {
    expect(formatBookingSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Lisbon")).toBe("18 gru, 10:00–11:00");
    expect(formatBookingSlot("2026-12-18T10:00:00Z", "2026-12-18T11:00:00Z", "Europe/Warsaw")).toBe("18 gru, 11:00–12:00");
  });
  it("takes the day from the office calendar, not UTC", () => {
    expect(formatBookingSlot("2026-01-15T23:30:00Z", "2026-01-16T00:30:00Z", "Europe/Warsaw")).toBe("16 sty, 00:30–01:30");
    expect(formatBookingSlot("2026-01-15T23:30:00Z", "2026-01-16T00:30:00Z", "Europe/Lisbon")).toBe("15 sty, 23:30–00:30");
  });
  it("follows daylight saving time changes", () => {
    expect(formatBookingSlot("2026-03-28T09:00:00Z", "2026-03-28T10:00:00Z", "Europe/Warsaw")).toBe("28 mar, 10:00–11:00");
    expect(formatBookingSlot("2026-03-30T09:00:00Z", "2026-03-30T10:00:00Z", "Europe/Warsaw")).toBe("30 mar, 11:00–12:00");
    expect(formatBookingSlot("2026-10-26T09:05:00Z", "2026-10-26T09:35:00Z", "Europe/Lisbon")).toBe("26 paź, 09:05–09:35");
  });
});
